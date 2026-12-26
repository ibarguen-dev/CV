import { TestBed } from '@angular/core/testing';
import { AiService } from './ai';

interface MockSession {
  prompt: ReturnType<typeof vi.fn>;
  promptStreaming: ReturnType<typeof vi.fn>;
  destroy: ReturnType<typeof vi.fn>;
}

function fakeStream(chunks: string[]): ReadableStream<string> {
  let index = 0;
  return {
    getReader: () => ({
      read: async () =>
        index < chunks.length
          ? { done: false, value: chunks[index++] }
          : { done: true, value: undefined },
      releaseLock: () => undefined,
    }),
  } as unknown as ReadableStream<string>;
}

function createMockSession(overrides: Partial<MockSession> = {}): MockSession {
  return {
    prompt: vi.fn(async () => 'texto mejorado'),
    promptStreaming: vi.fn(async () => fakeStream(['texto', ' mejorado'])),
    destroy: vi.fn(),
    ...overrides,
  };
}

function queuedStream(): {
  stream: ReadableStream<string>;
  push: (chunk: string) => void;
  close: () => void;
} {
  const queue: string[] = [];
  let pending: ((result: { done: boolean; value?: string }) => void) | null = null;
  let closed = false;

  const settle = (result: { done: boolean; value?: string }): void => {
    const resolve = pending;
    pending = null;
    resolve?.(result);
  };

  const stream = {
    getReader: () => ({
      read: async () => {
        if (queue.length) return { done: false, value: queue.shift() };
        if (closed) return { done: true, value: undefined };
        return new Promise<{ done: boolean; value?: string }>((resolve) => {
          pending = resolve;
        });
      },
      releaseLock: () => undefined,
    }),
  } as unknown as ReadableStream<string>;

  return {
    stream,
    push: (chunk: string) => {
      if (pending) settle({ done: false, value: chunk });
      else queue.push(chunk);
    },
    close: () => {
      closed = true;
      settle({ done: true, value: undefined });
    },
  };
}

function domError(name: string, extra: Record<string, unknown> = {}): Error {
  const err = new Error(name) as Error & Record<string, unknown>;
  err.name = name;
  Object.assign(err, extra);
  return err;
}

async function boot(status: PromptApiAvailability = 'available'): Promise<{
  service: AiService;
  session: MockSession;
  create: ReturnType<typeof vi.fn>;
}> {
  const session = createMockSession();
  const create = vi.fn(async () => session);
  vi.stubGlobal('LanguageModel', {
    availability: vi.fn(async () => status),
    create,
  });

  TestBed.configureTestingModule({});
  const service = TestBed.inject(AiService);
  await service.checkAvailability();

  return { service, session, create };
}

describe('AiService', () => {
  beforeEach(() => {
    TestBed.resetTestingModule();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('marca "unavailable" cuando el navegador no expone la API', async () => {
    vi.stubGlobal('LanguageModel', undefined);

    TestBed.configureTestingModule({});
    const service = TestBed.inject(AiService);
    await service.checkAvailability();

    expect(service.availability()).toBe('unavailable');
    expect(service.isAvailable()).toBe(false);
  });

  it('mantiene "checking" (y oculta la UI) mientras la comprobación no resuelve', () => {
    vi.stubGlobal('LanguageModel', {
      availability: vi.fn(() => new Promise(() => undefined)),
      create: vi.fn(),
    });

    TestBed.configureTestingModule({});
    const service = TestBed.inject(AiService);

    expect(service.availability()).toBe('checking');
    expect(service.isAvailable()).toBe(false);
  });

  it('habilita la UI cuando el modelo ya está disponible', async () => {
    const { service } = await boot('available');
    expect(service.availability()).toBe('available');
    expect(service.isAvailable()).toBe(true);
  });

  it('habilita la UI en "downloadable" (el usuario puede activar la descarga)', async () => {
    const { service } = await boot('downloadable');
    expect(service.availability()).toBe('downloadable');
    expect(service.isAvailable()).toBe(true);
  });

  it('soporta el alias legacy window.ai.languageModel', async () => {
    const session = createMockSession();
    vi.stubGlobal('LanguageModel', undefined);
    vi.stubGlobal('ai', {
      languageModel: {
        availability: vi.fn(async () => 'available'),
        create: vi.fn(async () => session),
      },
    });

    TestBed.configureTestingModule({});
    const service = TestBed.inject(AiService);
    await service.checkAvailability();

    expect(service.availability()).toBe('available');
    const res = await service.improveSummary({ currentSummary: 'x', profession: 'y' });
    expect(res.success).toBe(true);
  });

  it('envía el system prompt y el prompt de usuario al modelo', async () => {
    const { service, session, create } = await boot();

    const res = await service.improveSummary({
      currentSummary: 'Texto original',
      profession: 'Desarrolladora',
    });

    expect(res.success).toBe(true);
    expect(res.original).toBe('Texto original');
    expect(res.improved).toBe('texto mejorado');

    const createOptions = create.mock.calls[0][0];
    expect(createOptions.initialPrompts[0].role).toBe('system');
    expect(createOptions.initialPrompts[0].content).toContain('NO inventes');

    const userPrompt = session.promptStreaming.mock.calls[0][0];
    expect(userPrompt).toContain('Texto original');
    expect(userPrompt).toContain('Desarrolladora');
  });

  it('acumula el texto en streaming mientras llega', async () => {
    const { service, session } = await boot();
    const { stream, push, close } = queuedStream();
    session.promptStreaming.mockImplementation(async () => stream);

    const promise = service.improveSummary({ currentSummary: 'x', profession: 'y' });

    await new Promise((resolve) => setTimeout(resolve, 0));
    push('Parte ');
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(service.partialOutput()).toContain('Parte');

    push('uno y dos');
    await new Promise((resolve) => setTimeout(resolve, 0));
    close();

    const res = await promise;
    expect(res.improved).toBe('Parte uno y dos');
    expect(service.partialOutput()).toBe('Parte uno y dos');
  });

  it('cae a prompt() si promptStreaming no está soportado', async () => {
    const { service, session } = await boot();
    session.promptStreaming.mockRejectedValue(domError('NotSupportedError'));
    session.prompt.mockResolvedValue('respuesta completa');

    const res = await service.improveSummary({ currentSummary: 'x', profession: 'y' });

    expect(res.success).toBe(true);
    expect(res.improved).toBe('respuesta completa');
    expect(session.prompt).toHaveBeenCalled();
  });

  it('incluye el contexto opcional en el prompt de experiencia', async () => {
    const { service, session } = await boot();

    await service.improveExperience({
      company: 'Acme',
      position: 'Dev',
      currentDescription: 'Hice cosas',
      context: 'Busco un puesto de liderazgo',
    });

    const userPrompt = session.promptStreaming.mock.calls[0][0];
    expect(userPrompt).toContain('Acme');
    expect(userPrompt).toContain('Dev');
    expect(userPrompt).toContain('Busco un puesto de liderazgo');
  });

  it('pide skills con responseConstraint y mapea la respuesta', async () => {
    const { service, session } = await boot();
    session.prompt.mockResolvedValue(
      JSON.stringify({
        skills: [
          { name: 'Angular', level: 'expert', category: 'Frontend', reason: 'Uso diario' },
          { name: 'NestJS', level: 'advanced', category: 'Backend' },
        ],
      }),
    );

    const res = await service.suggestSkills({
      profession: 'Full Stack',
      experiences: [],
      education: [],
      currentSkills: [],
    });

    expect(res.success).toBe(true);
    expect(res.suggestedSkills).toHaveLength(2);
    expect(res.suggestedSkills?.[0].name).toBe('Angular');
    expect(res.suggestedSkills?.[0].level).toBe('expert');
    expect(res.suggestedSkills?.[0].category).toBe('Frontend');
    expect(res.suggestedSkills?.[1].level).toBe('advanced');

    const options = session.prompt.mock.calls[0][1];
    expect(options.responseConstraint).toBeDefined();
    expect(options.omitResponseConstraintInput).toBe(true);
  });

  it('descarta habilidades duplicadas y normaliza el nivel inválido', async () => {
    const { service, session } = await boot();
    session.prompt.mockResolvedValue(
      JSON.stringify({
        skills: [
          { name: 'Angular', level: 'experto', category: '' },
          { name: 'angular', level: 'advanced' },
        ],
      }),
    );

    const res = await service.suggestSkills({
      profession: 'x',
      experiences: [],
      education: [],
    });

    expect(res.suggestedSkills).toHaveLength(1);
    expect(res.suggestedSkills?.[0].level).toBe('intermediate');
    expect(res.suggestedSkills?.[0].category).toBeUndefined();
  });

  it('mapea el informe ATS y clampea las puntuaciones a 0-100', async () => {
    const { service, session } = await boot();
    session.prompt.mockResolvedValue(
      JSON.stringify({
        overall: 120,
        formatScore: -5,
        contentScore: 78,
        keywords: ['angular', '  ', 'nestjs'],
        missingKeywords: ['kubernetes'],
        suggestions: ['Cuantifica un logro'],
      }),
    );

    const res = await service.analyzeAts({ resumeText: 'mi cv', jobDescription: 'la oferta' });

    expect(res.success).toBe(true);
    expect(res.ats?.overall).toBe(100);
    expect(res.ats?.formatScore).toBe(0);
    expect(res.ats?.contentScore).toBe(78);
    expect(res.ats?.keywords).toEqual(['angular', 'nestjs']);
    expect(res.ats?.missingKeywords).toEqual(['kubernetes']);
    expect(res.score).toBe(100);
    expect(res.suggestions).toEqual(['Cuantifica un logro']);
  });

  it('reintenta sin responseConstraint cuando la build no lo soporta', async () => {
    const { service, session } = await boot();
    session.prompt
      .mockRejectedValueOnce(domError('NotSupportedError'))
      .mockResolvedValueOnce(JSON.stringify({ skills: [{ name: 'Angular', level: 'expert' }] }));

    const res = await service.suggestSkills({
      profession: 'x',
      experiences: [],
      education: [],
    });

    expect(res.success).toBe(true);
    expect(res.suggestedSkills?.[0].name).toBe('Angular');
    expect(session.prompt).toHaveBeenCalledTimes(2);

    expect(session.prompt.mock.calls[1][0]).toContain('EXCLUSIVAMENTE');
  });

  it('reporta JSON inválido cuando el modelo no devuelve el esquema', async () => {
    const { service, session } = await boot();
    session.prompt.mockResolvedValue('esto no es json');

    const res = await service.analyzeAts({ resumeText: 'mi cv' });

    expect(res.success).toBe(false);
    expect(res.errorCode).toBe('invalid-json');
    expect(service.error()).toContain('formato inválido');
  });

  it('extrae los datos del CV y normaliza fechas y niveles', async () => {
    const { service, session } = await boot();
    session.prompt.mockResolvedValue(
      JSON.stringify({
        personalInfo: {
          firstName: 'María',
          lastName: 'García',
          email: 'maria@correo.com',
          linkedin: '',
        },
        summary: 'Ingeniera de software.',
        experiences: [
          {
            company: 'Acme S.A.',
            position: 'Full Stack Developer',
            location: 'Bogotá',
            startDate: 'marzo 2022',
            endDate: 'Actualidad',
            isCurrentRole: false,
            description: 'Liderazgo técnico.',
          },
        ],
        education: [],
        skills: [{ name: 'Angular', level: 'experto', category: 'Frontend' }],
        languages: [{ name: 'Español', level: 'Nativo' }],
        projects: [],
        references: [],
        certifications: [],
      }),
    );

    const res = await service.extractCv({ resumeText: 'MARÍA GARCÍA...' });

    expect(res.success).toBe(true);
    expect(res.parsedCv?.personalInfo.firstName).toBe('María');
    expect(res.parsedCv?.summary).toBe('Ingeniera de software.');
    expect(res.parsedCv?.experiences[0].startDate).toBe('2022-03');

    expect(res.parsedCv?.experiences[0].endDate).toBeNull();
    expect(res.parsedCv?.experiences[0].isCurrentRole).toBe(true);

    expect(res.parsedCv?.skills[0].level).toBe('intermediate');

    const options = session.prompt.mock.calls[0][1];
    expect(options.responseConstraint).toBeDefined();
  });

  it('falla si el modelo no devuelve un JSON válido al extraer', async () => {
    const { service, session } = await boot();
    session.prompt.mockResolvedValue('nada útil');

    const res = await service.extractCv({ resumeText: 'mi cv' });

    expect(res.success).toBe(false);
    expect(res.errorCode).toBe('invalid-json');
  });

  it('mapea NotSupportedError a "unsupported"', async () => {
    const { service, session } = await boot();
    session.promptStreaming.mockRejectedValue(domError('NotSupportedError'));
    session.prompt.mockRejectedValue(domError('NotSupportedError'));

    const res = await service.improveSummary({ currentSummary: 'x', profession: 'y' });

    expect(res.success).toBe(false);
    expect(res.errorCode).toBe('unsupported');
    expect(service.error()).toContain('Chrome 148+');
  });

  it('mapea QuotaExceededError a "quota" e incluye los tokens', async () => {
    const { service, session } = await boot();
    session.promptStreaming.mockRejectedValue(
      domError('QuotaExceededError', { requested: 5000, contextWindow: 4096 }),
    );

    const res = await service.improveSummary({ currentSummary: 'x', profession: 'y' });

    expect(res.success).toBe(false);
    expect(res.errorCode).toBe('quota');
    expect(service.error()).toContain('5000');
    expect(service.error()).toContain('4096');
  });

  it('trata la cancelación como salida silenciosa, no como error', async () => {
    const { service, session } = await boot();
    session.promptStreaming.mockRejectedValue(domError('AbortError'));

    const res = await service.improveSummary({ currentSummary: 'x', profession: 'y' });

    expect(res.success).toBe(false);
    expect(res.errorCode).toBe('cancelled');
    expect(service.error()).toBeNull();
  });

  it('mapea un error desconocido a "unknown"', async () => {
    const { service, session } = await boot();
    session.promptStreaming.mockRejectedValue(new Error('boom'));

    const res = await service.improveSummary({ currentSummary: 'x', profession: 'y' });

    expect(res.success).toBe(false);
    expect(res.errorCode).toBe('unknown');
    expect(service.error()).toContain('No se pudo completar');
  });

  it('destruye siempre la sesión, incluso tras un error', async () => {
    const { service, session } = await boot();
    session.promptStreaming.mockRejectedValue(new Error('boom'));

    await service.improveSummary({ currentSummary: 'x', profession: 'y' });

    expect(session.destroy).toHaveBeenCalled();
  });

  it('cancel() aborta la petición en vuelo', async () => {
    const { service, create } = await boot();
    let createSignal: AbortSignal | undefined;
    create.mockImplementation(async (options: { signal?: AbortSignal }) => {
      createSignal = options.signal;
      return createMockSession();
    });

    const promise = service.improveSummary({ currentSummary: 'x', profession: 'y' });
    service.cancel();
    await promise;

    expect(createSignal?.aborted).toBe(true);
  });

  it('expone el progreso de descarga del modelo', async () => {
    const { service, create } = await boot('downloadable');
    let monitor: ((m: PromptApiMonitor) => void) | undefined;
    create.mockImplementation(async (options: { monitor?: (m: PromptApiMonitor) => void }) => {
      monitor = options.monitor;
      return createMockSession();
    });

    await service.enableModel();

    monitor?.({
      addEventListener: (_type, listener) => listener({ type: 'downloadprogress', loaded: 0.42 }),
    });

    expect(service.downloadProgress()).toBe(0.42);
  });

  it('marca isBusy y currentFeature durante la petición', async () => {
    const { service, session } = await boot();
    let release: (() => void) | undefined;
    session.promptStreaming.mockImplementation(
      async () =>
        new Promise<ReadableStream<string>>((resolve) => {
          release = () => resolve(fakeStream(['ok']));
        }),
    );

    const promise = service.improveSummary({ currentSummary: 'x', profession: 'y' });
    await Promise.resolve();

    expect(service.isBusy()).toBe(true);
    expect(service.currentFeature()).toBe('improve-summary');

    release?.();
    await promise;

    expect(service.isBusy()).toBe(false);
    expect(service.currentFeature()).toBeNull();
  });

  it('clearError() limpia el mensaje de error', async () => {
    const { service, session } = await boot();
    session.promptStreaming.mockRejectedValue(new Error('boom'));

    await service.improveSummary({ currentSummary: 'x', profession: 'y' });
    expect(service.error()).not.toBeNull();

    service.clearError();
    expect(service.error()).toBeNull();
  });
});
