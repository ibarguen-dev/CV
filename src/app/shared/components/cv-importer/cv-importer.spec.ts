import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CvBuilder } from '../../../core/service';
import { CvImporterComponent } from './cv-importer';

const CV = `MARÍA GARCÍA
Desarrolladora Full Stack
Bogotá, Colombia
maria.garcia@correo.com

EXPERIENCIA
Full Stack Developer | Acme S.A.
Mar 2022 - Actualidad | Bogotá
Liderazgo técnico de un equipo.
`;

describe('CvImporterComponent', () => {
  let component: CvImporterComponent;
  let fixture: ComponentFixture<CvImporterComponent>;
  let cv: CvBuilder;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CvImporterComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CvImporterComponent);
    component = fixture.componentInstance;
    cv = TestBed.inject(CvBuilder);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('empieza colapsado', () => {
    const c = component as unknown as { open: () => boolean };
    expect(c.open()).toBe(false);
  });

  it('se abre y se cierra al pulsar la cabecera', () => {
    const c = component as unknown as { open: () => boolean; toggle: () => void };
    c.toggle();
    expect(c.open()).toBe(true);
    c.toggle();
    expect(c.open()).toBe(false);
  });

  it('analiza un archivo de texto y muestra la revisión', async () => {
    const c = component as unknown as {
      open: () => boolean;
      status: () => string;
      plan: () => Array<{ key: string; action: string }>;
      onFile: (event: Event) => void;
    };

    const file = new File([CV], 'cv.txt', { type: 'text/plain' });
    const input = document.createElement('input');
    Object.defineProperty(input, 'files', { value: [file] });
    const event = { target: input } as unknown as Event;

    c.open();
    c.onFile(event);
    
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(c.status()).toBe('ready');
    expect(c.plan().length).toBeGreaterThan(0);
    expect(c.plan().every((item) => item.action === 'fill')).toBe(true);
  });

  it('aplica los datos al editor', async () => {
    const c = component as unknown as {
      open: () => boolean;
      status: () => string;
      onFile: (event: Event) => void;
      apply: () => void;
    };

    const file = new File([CV], 'cv.txt', { type: 'text/plain' });
    const input = document.createElement('input');
    Object.defineProperty(input, 'files', { value: [file] });

    c.open();
    c.onFile({ target: input } as unknown as Event);
    await new Promise((resolve) => setTimeout(resolve, 0));
    c.apply();

    expect(cv.personalInfo().firstName).toBe('María');
    expect(cv.experiences()).toHaveLength(1);
  });

  it('muestra un error claro cuando el archivo no se puede leer', async () => {
    const c = component as unknown as {
      open: () => boolean;
      error: () => string | null;
      status: () => string;
      onFile: (event: Event) => void;
    };

    const file = new File(['no es un pdf'], 'cv.pdf', { type: 'application/pdf' });
    const input = document.createElement('input');
    Object.defineProperty(input, 'files', { value: [file] });

    c.open();
    c.onFile({ target: input } as unknown as Event);
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(c.error()).toBeTruthy();
    expect(c.status()).toBe('idle');
  });
});
