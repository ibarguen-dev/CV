import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AiService } from '../../../core/service/ai/ai';
import { AiApplied } from '../../model';
import { AiAssistant } from './ai-assistant';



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


function deferredStream(): {
  stream: ReadableStream<string>;
  deliver: (text: string) => void;
} {
  let pending: ((text: string) => void) | null = null;
  let queued: string | null = null;
  let delivered = false;

  const stream = {
    getReader: () => ({
      read: () =>
        new Promise<{ done: boolean; value?: string }>((resolve) => {
          
          if (delivered) {
            resolve({ done: true, value: undefined });
            return;
          }
          
          if (queued !== null) {
            const text = queued;
            queued = null;
            delivered = true;
            resolve({ done: false, value: text });
            return;
          }
          pending = (text: string) => {
            delivered = true;
            resolve({ done: false, value: text });
          };
        }),
      releaseLock: () => undefined,
    }),
  } as unknown as ReadableStream<string>;

  return {
    stream,
    deliver: (text: string) => {
      if (pending) {
        const resolve = pending;
        pending = null;
        resolve(text);
      } else {
        queued = text;
      }
    },
  };
}

function createMockSession(overrides: Partial<MockSession> = {}): MockSession {
  return {
    prompt: vi.fn(async () => 'texto mejorado'),
    promptStreaming: vi.fn(async () => fakeStream(['texto mejorado'])),
    destroy: vi.fn(),
    ...overrides,
  };
}


function buttonByText(root: HTMLElement, text: string): HTMLButtonElement | null {
  const buttons = Array.from(root.querySelectorAll('app-ui-button button')) as HTMLButtonElement[];
  return buttons.find((b) => (b.textContent ?? '').includes(text)) ?? null;
}


function flush(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

async function setup(
  options: {
    status?: PromptApiAvailability;
    feature?: 'improve-summary' | 'improve-experience' | 'suggest-skills';
    request?: Record<string, unknown>;
    session?: Partial<MockSession>;
  } = {},
): Promise<{
  fixture: ComponentFixture<AiAssistant>;
  session: MockSession;
  service: AiService;
}> {
  const session = createMockSession(options.session);
  vi.stubGlobal('LanguageModel', {
    availability: vi.fn(async () => options.status ?? 'available'),
    create: vi.fn(async () => session),
  });

  TestBed.configureTestingModule({ imports: [AiAssistant] });
  const fixture = TestBed.createComponent(AiAssistant);
  fixture.componentRef.setInput('feature', options.feature ?? 'improve-summary');
  fixture.componentRef.setInput(
    'request',
    options.request ?? { currentSummary: 'Texto original', profession: 'Desarrolladora' },
  );
  fixture.componentRef.setInput('originalText', 'Texto original');

  const service = TestBed.inject(AiService);
  await service.checkAvailability();
  fixture.detectChanges();

  return { fixture, session, service };
}

describe('AiAssistant', () => {
  beforeEach(() => {
    TestBed.resetTestingModule();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  
  
  

  it('no renderiza nada si el navegador no soporta la IA local', async () => {
    const { fixture } = await setup({ status: 'unavailable' });

    expect(fixture.nativeElement.querySelector('app-ui-button')).toBeNull();
    expect(fixture.nativeElement.textContent).not.toContain('Mejorar');
  });

  it('muestra el botón con su etiqueta cuando la IA está disponible', async () => {
    const { fixture } = await setup();

    const button = fixture.nativeElement.querySelector('app-ui-button button');
    expect(button).toBeTruthy();
    expect(button?.textContent).toContain('Mejorar con IA');
  });

  it('ofrece activar el modelo cuando todavía hay que descargarlo', async () => {
    const { fixture } = await setup({ status: 'downloadable' });

    const button = fixture.nativeElement.querySelector('app-ui-button button');
    expect(button?.textContent).toContain('Activar IA');
    expect(fixture.nativeElement.textContent).toContain('Se descargará el modelo de IA');
  });

  it('muestra la barra de progreso mientras se descarga', async () => {
    const { fixture } = await setup({ status: 'downloading' });

    expect(fixture.nativeElement.textContent).toContain('Descargando el modelo de IA');
  });

  
  
  

  it('abre el panel en estado "Generando" y luego muestra el resultado', async () => {
    const { stream, deliver } = deferredStream();
    const { fixture, session } = await setup({
      session: { promptStreaming: vi.fn(async () => stream) },
    });

    const trigger = fixture.nativeElement.querySelector('app-ui-button button') as HTMLButtonElement;
    trigger.click();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Generando en tu dispositivo');

    deliver('Texto mejorado');
    await flush();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Texto original');
    expect(fixture.nativeElement.textContent).toContain('Texto mejorado');
    expect(buttonByText(fixture.nativeElement, 'Aplicar')).toBeTruthy();
    expect(buttonByText(fixture.nativeElement, 'Descartar')).toBeTruthy();
    expect(buttonByText(fixture.nativeElement, 'Regenerar')).toBeTruthy();
    expect(session.destroy).toHaveBeenCalled();
  });

  it('emite "text" al aplicar y cierra el panel', async () => {
    const { fixture } = await setup();
    const emitted: AiApplied[] = [];
    fixture.componentInstance.applied.subscribe((value) => emitted.push(value));

    const trigger = fixture.nativeElement.querySelector('app-ui-button button') as HTMLButtonElement;
    trigger.click();
    await flush();
    fixture.detectChanges();

    const apply = buttonByText(fixture.nativeElement, 'Aplicar') as HTMLButtonElement;
    apply.click();
    fixture.detectChanges();

    expect(emitted).toHaveLength(1);
    expect(emitted[0]).toEqual({ kind: 'text', text: 'texto mejorado' });
    expect(fixture.nativeElement.textContent).not.toContain('Versión sugerida');
  });

  it('descartar cierra el panel sin emitir nada', async () => {
    const { fixture } = await setup();
    const emitted: AiApplied[] = [];
    fixture.componentInstance.applied.subscribe((value) => emitted.push(value));

    const trigger = fixture.nativeElement.querySelector('app-ui-button button') as HTMLButtonElement;
    trigger.click();
    await flush();
    fixture.detectChanges();

    const discard = buttonByText(fixture.nativeElement, 'Descartar') as HTMLButtonElement;
    discard.click();
    fixture.detectChanges();

    expect(emitted).toHaveLength(0);
    expect(fixture.nativeElement.textContent).not.toContain('Versión sugerida');
  });

  it('regenerar pide una segunda respuesta', async () => {
    const { fixture, session } = await setup();

    const trigger = fixture.nativeElement.querySelector('app-ui-button button') as HTMLButtonElement;
    trigger.click();
    await flush();
    fixture.detectChanges();

    const regenerate = buttonByText(fixture.nativeElement, 'Regenerar') as HTMLButtonElement;
    regenerate.click();
    await flush();
    fixture.detectChanges();

    expect(session.promptStreaming).toHaveBeenCalledTimes(2);
  });

  it('muestra el error normalizado cuando la generación falla', async () => {
    const notSupported = async () => {
      const err = new Error('boom');
      err.name = 'NotSupportedError';
      throw err;
    };
    const { fixture } = await setup({
      session: {
        
        promptStreaming: vi.fn(notSupported),
        prompt: vi.fn(notSupported),
      },
    });

    const trigger = fixture.nativeElement.querySelector('app-ui-button button') as HTMLButtonElement;
    trigger.click();
    await flush();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Chrome 148+');
    expect(buttonByText(fixture.nativeElement, 'Reintentar')).toBeTruthy();
  });

  
  
  

  it('lista las habilidades sugeridas y solo aplica las marcadas', async () => {
    const { fixture, session } = await setup({
      feature: 'suggest-skills',
      request: { profession: 'Full Stack', experiences: [], education: [] },
      session: {
        promptStreaming: vi.fn(),
        prompt: vi.fn(async () =>
          JSON.stringify({
            skills: [
              { name: 'Angular', level: 'expert', category: 'Frontend' },
              { name: 'NestJS', level: 'advanced', category: 'Backend' },
            ],
          }),
        ),
      },
    });

    const emitted: AiApplied[] = [];
    fixture.componentInstance.applied.subscribe((value) => emitted.push(value));

    const trigger = fixture.nativeElement.querySelector('app-ui-button button') as HTMLButtonElement;
    trigger.click();
    await flush();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Angular');
    expect(fixture.nativeElement.textContent).toContain('NestJS');

    
    const checkboxes = Array.from(
      fixture.nativeElement.querySelectorAll('input[type="checkbox"]'),
    ) as HTMLInputElement[];
    expect(checkboxes).toHaveLength(2);
    checkboxes[1].click();
    fixture.detectChanges();

    const apply = buttonByText(fixture.nativeElement, 'Aplicar') as HTMLButtonElement;
    apply.click();
    fixture.detectChanges();

    expect(emitted).toHaveLength(1);
    const applied = emitted[0];
    expect(applied.kind).toBe('skills');
    if (applied.kind === 'skills') {
      expect(applied.skills).toHaveLength(1);
      expect(applied.skills[0].name).toBe('Angular');
      expect(applied.skills[0].level).toBe('expert');
    }
    expect(session.prompt).toHaveBeenCalled();
  });
});
