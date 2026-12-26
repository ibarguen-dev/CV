import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CvBuilder } from '../../../core/service';
import { CvSummary } from './cv-summary';

describe('CvSummary', () => {
  let component: CvSummary;
  let fixture: ComponentFixture<CvSummary>;
  let cv: CvBuilder;

  beforeEach(async () => {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [CvSummary],
    }).compileComponents();

    fixture = TestBed.createComponent(CvSummary);
    component = fixture.componentInstance;
    cv = TestBed.inject(CvBuilder);
    cv.reset();
    await fixture.whenStable();
  });

  afterEach(() => cv.reset());

  
  function flush(): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, 0));
  }

  
  function textarea(): HTMLTextAreaElement {
    return fixture.nativeElement.querySelector('textarea') as HTMLTextAreaElement;
  }

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('update() escribe en el store (guardado automático)', () => {
    component.update('Texto nuevo');

    expect(cv.summary()).toBe('Texto nuevo');
  });

  it('update() no recorta el texto: se puede escribir un espacio', () => {
    component.update('Ingeniera ');

    expect(cv.summary()).toBe('Ingeniera ');
  });

  it('el textarea refleja lo que hay en el store', async () => {
    cv.setSummary('Resumen guardado');
    fixture.detectChanges();
    await flush();

    expect(textarea().value).toBe('Resumen guardado');
  });

  it('applySuggestion escribe la sugerencia en el store', async () => {
    component.applySuggestion({ kind: 'text', text: 'Resumen mejorado' });
    fixture.detectChanges();
    await flush();

    expect(textarea().value).toBe('Resumen mejorado');
    expect(cv.summary()).toBe('Resumen mejorado');
  });

  it('ignora las sugerencias que no son de texto', async () => {
    component.applySuggestion({ kind: 'skills', skills: [] });
    fixture.detectChanges();
    await flush();

    expect(textarea().value).toBe('');
  });

  it('el botón de IA no aparece si el navegador no soporta la IA local', () => {
    fixture.detectChanges();

    const buttons = Array.from(
      fixture.nativeElement.querySelectorAll('app-ui-button button'),
    ) as HTMLButtonElement[];
    const aiButton = buttons.find((b) => (b.textContent ?? '').includes('IA'));

    expect(aiButton).toBeUndefined();
  });
});
