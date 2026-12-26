import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { Editor } from './editor';
import { CvBuilder } from '../../core/service/cv-builder/cv-builder';
import { CV_STORAGE_KEY, CvStorage } from '../../core/service/storage/cv-storage';
import { AiService } from '../../core/service/ai/ai';
import { PdfExportService } from '../../core/service/pdf/pdf-export.service';


describe('Editor', () => {
  let fixture: ComponentFixture<Editor>;
  let component: Editor;
  let cv: CvBuilder;
  let storage: CvStorage;
  
  let pdfDownload: ReturnType<typeof vi.fn>;

  
  function configure(queryParams: Record<string, string> = {}): void {
    TestBed.resetTestingModule();
    pdfDownload = vi.fn(async () => undefined);
    TestBed.configureTestingModule({
      imports: [Editor],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: { queryParamMap: convertToParamMap(queryParams) },
          },
        },
        { provide: PdfExportService, useValue: { download: pdfDownload } },
      ],
    });

    fixture = TestBed.createComponent(Editor);
    component = fixture.componentInstance;
    cv = TestBed.inject(CvBuilder);
    storage = TestBed.inject(CvStorage);
  }

  beforeEach(() => {
    localStorage.clear();
    cv = undefined as never;
  });

  afterEach(() => {
    localStorage.clear();
    vi.unstubAllGlobals();
  });

  
  function waitForAutosave(): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, 800));
  }

  
  
  

  it('debe renderizar los 9 editores y el selector de plantilla', () => {
    configure();
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('app-cv-personal-info')).toBeTruthy();
    expect(root.querySelector('app-cv-summary')).toBeTruthy();
    expect(root.querySelector('app-cv-experience')).toBeTruthy();
    expect(root.querySelector('app-cv-education')).toBeTruthy();
    expect(root.querySelector('app-cv-projects')).toBeTruthy();
    expect(root.querySelector('app-cv-skills')).toBeTruthy();
    expect(root.querySelector('app-cv-languages')).toBeTruthy();
    expect(root.querySelector('app-cv-references')).toBeTruthy();
    expect(root.querySelector('app-cv-certifications')).toBeTruthy();
    expect(root.querySelector('[aria-label="Seleccionar plantilla"]')).toBeTruthy();
  });

  it('funciona sin ningún proveedor HTTP (no hay backend)', () => {
    
    
    configure();
    expect(() => fixture.detectChanges()).not.toThrow();
  });

  
  
  

  it('hidrata el store con lo que hay guardado en localStorage', () => {
    localStorage.setItem(
      CV_STORAGE_KEY,
      JSON.stringify({
        version: 1,
        savedAt: Date.now(),
        templateId: 'classic',
        personalInfo: {
          firstName: 'Ana',
          lastName: 'Pérez',
          profession: 'Diseñadora',
          email: '',
          phone: '',
          city: '',
          country: '',
        },
        summary: 'Resumen guardado',
        experiences: [],
        education: [],
        skills: [],
        languages: [],
        projects: [],
      }),
    );

    configure();
    fixture.detectChanges();

    expect(cv.personalInfo().firstName).toBe('Ana');
    expect(cv.summary()).toBe('Resumen guardado');
    expect(cv.template()).toBe('classic');
  });

  it('descarta los datos caducados (más de 3 días)', () => {
    const expired = Date.now() - 4 * 24 * 60 * 60 * 1000;
    localStorage.setItem(
      CV_STORAGE_KEY,
      JSON.stringify({
        version: 1,
        savedAt: expired,
        templateId: 'modern',
        personalInfo: {
          firstName: 'Viejo',
          lastName: 'Caducado',
          profession: '',
          email: '',
          phone: '',
          city: '',
          country: '',
        },
        summary: '',
        experiences: [],
        education: [],
        skills: [],
        languages: [],
        projects: [],
      }),
    );

    configure();
    fixture.detectChanges();

    expect(cv.personalInfo().firstName).toBe('');
    
    expect(localStorage.getItem(CV_STORAGE_KEY)).toBeNull();
  });

  it('guarda automáticamente los cambios', async () => {
    configure();
    fixture.detectChanges();

    cv.setPersonalInfo({
      firstName: 'María',
      lastName: 'García',
      profession: 'Dev',
      email: '',
      phone: '',
      city: '',
      country: '',
    });

    await waitForAutosave();

    const raw = localStorage.getItem(CV_STORAGE_KEY);
    expect(raw).toBeTruthy();
    const saved = JSON.parse(raw as string);
    expect(saved.personalInfo.firstName).toBe('María');
    expect(saved.version).toBe(1);
    expect(typeof saved.savedAt).toBe('number');
  });

  it('no renueva el plazo de 3 días al simplemente abrir la página', async () => {
    const savedAt = Date.now() - 60_000;
    localStorage.setItem(
      CV_STORAGE_KEY,
      JSON.stringify({
        version: 1,
        savedAt,
        templateId: 'modern',
        personalInfo: {
          firstName: 'Ana',
          lastName: '',
          profession: '',
          email: '',
          phone: '',
          city: '',
          country: '',
        },
        summary: '',
        experiences: [],
        education: [],
        skills: [],
        languages: [],
        projects: [],
      }),
    );

    configure();
    fixture.detectChanges();
    await waitForAutosave();

    const saved = JSON.parse(localStorage.getItem(CV_STORAGE_KEY) as string);
    expect(saved.savedAt).toBe(savedAt);
  });

  it('no crea un CV vacío al simplemente abrir la página', async () => {
    configure();
    fixture.detectChanges();
    await waitForAutosave();

    expect(localStorage.getItem(CV_STORAGE_KEY)).toBeNull();
  });

  it('los formularios reflejan lo que hay guardado', async () => {
    localStorage.setItem(
      CV_STORAGE_KEY,
      JSON.stringify({
        version: 1,
        savedAt: Date.now(),
        templateId: 'modern',
        personalInfo: {
          firstName: 'Ana',
          lastName: 'Pérez',
          profession: 'Diseñadora',
          email: '',
          phone: '',
          city: '',
          country: '',
        },
        summary: 'Resumen guardado',
        experiences: [],
        education: [],
        skills: [],
        languages: [],
        projects: [],
      }),
    );

    configure();
    fixture.detectChanges();
    await fixture.whenStable();

    const root = fixture.nativeElement as HTMLElement;
    const firstName = root.querySelector('input[name="firstName"]') as HTMLInputElement;
    const summary = root.querySelector('textarea[name="summary"]') as HTMLTextAreaElement;

    expect(firstName.value).toBe('Ana');
    expect(summary.value).toBe('Resumen guardado');
  });

  it('ignora datos con un esquema desconocido', () => {
    localStorage.setItem(
      CV_STORAGE_KEY,
      JSON.stringify({ version: 99, savedAt: Date.now(), personalInfo: {} }),
    );

    configure();
    fixture.detectChanges();

    expect(cv.personalInfo().firstName).toBe('');
    expect(localStorage.getItem(CV_STORAGE_KEY)).toBeNull();
  });

  it('clearCv() borra el CV del navegador y vacía el store', () => {
    configure();
    fixture.detectChanges();

    cv.setPersonalInfo({
      firstName: 'Ana',
      lastName: 'Pérez',
      profession: '',
      email: '',
      phone: '',
      city: '',
      country: '',
    });
    storage.write(cv.snapshot());

    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true);
    component.clearCv();
    confirmSpy.mockRestore();

    expect(localStorage.getItem(CV_STORAGE_KEY)).toBeNull();
    expect(cv.personalInfo().firstName).toBe('');
  });

  it('clearCv() no borra nada si el usuario cancela la confirmación', () => {
    configure();
    fixture.detectChanges();

    cv.setPersonalInfo({
      firstName: 'Ana',
      lastName: 'Pérez',
      profession: '',
      email: '',
      phone: '',
      city: '',
      country: '',
    });
    storage.write(cv.snapshot());

    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(false);
    component.clearCv();
    confirmSpy.mockRestore();

    expect(cv.personalInfo().firstName).toBe('Ana');
    expect(localStorage.getItem(CV_STORAGE_KEY)).toBeTruthy();
  });

  
  
  

  it('aplica la plantilla pedida por query param', () => {
    configure({ template: 'geometric' });
    fixture.detectChanges();

    expect(cv.template()).toBe('geometric');
  });

  it('ignora una plantilla desconocida en la query param', () => {
    configure({ template: 'inventada' });
    fixture.detectChanges();

    expect(cv.template()).toBe('modern');
  });

  it('selectTemplate() cambia la plantilla activa', () => {
    configure();
    fixture.detectChanges();

    component.selectTemplate('classic');
    expect(cv.template()).toBe('classic');

    component.selectTemplate('geometric');
    expect(cv.template()).toBe('geometric');
  });

  it('loadDemo() llena el store respetando la plantilla activa', () => {
    configure();
    fixture.detectChanges();
    component.selectTemplate('classic');

    component.loadDemo();

    expect(cv.personalInfo().firstName).toBe('María');
    expect(cv.experiences().length).toBeGreaterThan(0);
    expect(cv.template()).toBe('classic');
  });

  
  
  

  it('printPreview() abre el diálogo de impresión', () => {
    configure();
    fixture.detectChanges();

    const printSpy = vi.spyOn(window, 'print').mockImplementation(() => undefined);
    component.printPreview();
    expect(printSpy).toHaveBeenCalled();
    printSpy.mockRestore();
  });

  it('downloadPdf() genera el PDF con los datos del CV', async () => {
    configure();
    fixture.detectChanges();

    await component.downloadPdf();

    expect(pdfDownload).toHaveBeenCalled();
    const [datos, plantilla, modo] = pdfDownload.mock.calls[0] as unknown as [
      { personalInfo: { firstName: string } },
      string,
      string,
    ];
    expect(datos.personalInfo.firstName).toBe('');
    expect(plantilla).toBe('modern');
    
    expect(modo).toBe('diseno');
  });

  it('downloadPdf("texto") pide el PDF vectorial', async () => {
    configure();
    fixture.detectChanges();

    await component.downloadPdf('texto');

    const [, , modo] = pdfDownload.mock.calls[0] as unknown as [unknown, unknown, string];
    expect(modo).toBe('texto');
  });

  it('downloadPdf() informa si no se pudo generar', async () => {
    configure();
    fixture.detectChanges();
    pdfDownload.mockRejectedValueOnce(new Error('fallo') as never);

    await component.downloadPdf();

    expect(
      (component as unknown as { exportError: () => string | null }).exportError(),
    ).toContain('No se pudo generar el PDF');
  });

  it('no muestra el botón de análisis ATS sin soporte de IA local', () => {
    configure();
    fixture.detectChanges();

    const buttons = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('app-ui-button button'),
    ) as HTMLButtonElement[];
    const atsButton = buttons.find((b) => (b.textContent ?? '').includes('Análisis ATS'));

    expect(atsButton).toBeUndefined();
  });

  it('muestra el botón de análisis ATS cuando la IA local está disponible', async () => {
    vi.stubGlobal('LanguageModel', {
      availability: vi.fn(async () => 'available'),
      create: vi.fn(),
    });

    configure();
    
    await TestBed.inject(AiService).checkAvailability();
    fixture.detectChanges();

    const buttons = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('app-ui-button button'),
    ) as HTMLButtonElement[];
    const atsButton = buttons.find((b) => (b.textContent ?? '').includes('Análisis ATS'));

    expect(atsButton).toBeTruthy();
  });
});
