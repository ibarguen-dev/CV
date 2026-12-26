import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AiService } from '../../../core/service/ai/ai';
import { AiAtsModal } from './ai-ats-modal';



const ATS_REPORT = {
  overall: 78,
  formatScore: 85,
  contentScore: 71,
  keywords: ['angular', 'nestjs'],
  missingKeywords: ['kubernetes'],
  suggestions: ['Cuantifica dos logros con métricas.'],
};

async function setup(
  options: { open?: boolean; resumeText?: string; prompt?: ReturnType<typeof vi.fn> } = {},
): Promise<{ fixture: ComponentFixture<AiAtsModal>; prompt: ReturnType<typeof vi.fn> }> {
  const prompt =
    options.prompt ?? vi.fn(async () => JSON.stringify(ATS_REPORT));

  vi.stubGlobal('LanguageModel', {
    availability: vi.fn(async () => 'available'),
    create: vi.fn(async () => ({
      prompt,
      promptStreaming: vi.fn(),
      destroy: vi.fn(),
    })),
  });

  TestBed.configureTestingModule({ imports: [AiAtsModal] });
  const fixture = TestBed.createComponent(AiAtsModal);
  fixture.componentRef.setInput('open', options.open ?? true);
  fixture.componentRef.setInput('resumeText', options.resumeText ?? 'MARÍA GARCÍA\nDesarrolladora');

  const service = TestBed.inject(AiService);
  await service.checkAvailability();
  fixture.detectChanges();

  return { fixture, prompt };
}


function buttonByText(root: HTMLElement, text: string): HTMLButtonElement | null {
  const buttons = Array.from(root.querySelectorAll('app-ui-button button')) as HTMLButtonElement[];
  return buttons.find((b) => (b.textContent ?? '').includes(text)) ?? null;
}


function flush(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

describe('AiAtsModal', () => {
  beforeEach(() => {
    TestBed.resetTestingModule();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('no renderiza el overlay cuando está cerrado', async () => {
    const { fixture } = await setup({ open: false });

    expect(fixture.nativeElement.querySelector('[role="dialog"]')).toBeNull();
  });

  it('muestra el diálogo con el campo de oferta y los botones', async () => {
    const { fixture } = await setup();

    const dialog = fixture.nativeElement.querySelector('[role="dialog"]');
    expect(dialog).toBeTruthy();
    expect(fixture.nativeElement.querySelector('textarea')).toBeTruthy();
    expect(buttonByText(fixture.nativeElement, 'Cancelar')).toBeTruthy();
    expect(buttonByText(fixture.nativeElement, 'Analizar')).toBeTruthy();
  });

  it('analiza y muestra puntuaciones, palabras clave y sugerencias', async () => {
    const { fixture, prompt } = await setup();

    const analyze = buttonByText(fixture.nativeElement, 'Analizar') as HTMLButtonElement;
    analyze.click();
    await flush();
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent ?? '';
    expect(text).toContain('78');
    expect(text).toContain('85');
    expect(text).toContain('71');
    expect(text).toContain('angular');
    expect(text).toContain('kubernetes');
    expect(text).toContain('Cuantifica dos logros con métricas.');
    expect(prompt).toHaveBeenCalled();
  });

  it('permite analizar sin pegar oferta (el campo es opcional)', async () => {
    const { fixture, prompt } = await setup();

    const analyze = buttonByText(fixture.nativeElement, 'Analizar') as HTMLButtonElement;
    expect(analyze.disabled).toBe(false);
    analyze.click();
    await flush();

    expect(prompt).toHaveBeenCalled();
  });

  it('avisa cuando la hoja de vida está vacía y no permite analizar', async () => {
    const { fixture } = await setup({ resumeText: '' });

    expect(fixture.nativeElement.textContent).toContain('Tu hoja de vida está vacía');
    const analyze = buttonByText(fixture.nativeElement, 'Analizar') as HTMLButtonElement;
    expect(analyze.disabled).toBe(true);
  });

  it('emite "closed" al cancelar', async () => {
    const { fixture } = await setup();
    let closed = false;
    fixture.componentInstance.closed.subscribe(() => (closed = true));

    const cancel = buttonByText(fixture.nativeElement, 'Cancelar') as HTMLButtonElement;
    cancel.click();

    expect(closed).toBe(true);
  });

  it('muestra el error y no pinta puntuaciones cuando el análisis falla', async () => {
    const prompt = vi.fn(async () => {
      const err = new Error('boom');
      err.name = 'QuotaExceededError';
      throw err;
    });
    const { fixture } = await setup({ prompt });

    const analyze = buttonByText(fixture.nativeElement, 'Analizar') as HTMLButtonElement;
    analyze.click();
    await flush();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('demasiado largo');
    expect(fixture.nativeElement.textContent).not.toContain('Palabras clave encontradas');
  });
});
