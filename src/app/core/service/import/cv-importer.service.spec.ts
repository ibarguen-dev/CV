import { TestBed } from '@angular/core/testing';
import { ParsedResume } from '../../../shared/model';
import { CvBuilder } from '../cv-builder/cv-builder';
import { CvImporter, toSafeUrl } from './cv-importer.service';


function parsed(overrides: Partial<ParsedResume> = {}): ParsedResume {
  return {
    personalInfo: {
      firstName: 'María',
      lastName: 'García',
      email: 'maria@correo.com',
      phone: '+57 300 000 0000',
      linkedin: 'linkedin.com/in/maria-garcia',
    },
    summary: 'Ingeniera de software.',
    experiences: [
      {
        company: 'Acme S.A.',
        position: 'Full Stack Developer',
        location: 'Bogotá',
        startDate: '2022-03',
        endDate: null,
        isCurrentRole: true,
        description: 'Liderazgo técnico.',
      },
    ],
    education: [
      {
        institution: 'Universidad Nacional',
        degree: 'Ingeniería de Sistemas',
        field: 'Computación',
        startDate: '2016-01',
        endDate: '2020-01',
        isCurrent: false,
        description: '',
        location: 'Bogotá',
      },
    ],
    skills: [{ name: 'Angular', level: 'expert', category: 'Frontend' }],
    languages: [{ name: 'Español', level: 'Nativo' }],
    projects: [],
    references: [],
    certifications: [],
    ...overrides,
  };
}

describe('CvImporter', () => {
  let importer: CvImporter;
  let cv: CvBuilder;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    importer = TestBed.inject(CvImporter);
    cv = TestBed.inject(CvBuilder);
  });

  it('should be created', () => {
    expect(importer).toBeTruthy();
  });

  describe('plan', () => {
    it('marca como "rellena" lo que el editor tiene vacío', () => {
      const items = importer.plan(parsed());
      const email = items.find((i) => i.key === 'personalInfo.email');
      expect(email?.action).toBe('fill');

      const experiences = items.find((i) => i.key === 'experiences');
      expect(experiences?.action).toBe('fill');
    });

    it('marca como "respeta" lo que la persona ya escribió', () => {
      cv.setPersonalInfo({
        ...cv.personalInfo(),
        firstName: 'Ana',
      });

      const items = importer.plan(parsed());
      const name = items.find((i) => i.key === 'personalInfo.firstName');
      expect(name?.action).toBe('keep');
      expect(name?.reason).toContain('Ana');
    });
  });

  describe('apply', () => {
    it('rellena los campos vacíos', () => {
      const result = importer.apply(parsed());

      expect(cv.personalInfo().firstName).toBe('María');
      expect(cv.personalInfo().email).toBe('maria@correo.com');
      expect(cv.summary()).toBe('Ingeniera de software.');
      expect(result.filled).toContain('Nombre');
    });

    it('no pisa lo que ya estaba escrito', () => {
      cv.setPersonalInfo({
        ...cv.personalInfo(),
        firstName: 'Ana',
        email: 'ana@correo.com',
      });

      const result = importer.apply(parsed());

      expect(cv.personalInfo().firstName).toBe('Ana');
      expect(cv.personalInfo().email).toBe('ana@correo.com');
      expect(result.kept).toContain('Nombre');
      expect(result.filled).not.toContain('Nombre');
    });

    it('añade las listas con identificadores nuevos y activa las secciones', () => {
      importer.apply(parsed());

      expect(cv.experiences()).toHaveLength(1);
      expect(cv.experiences()[0].id).toBeTruthy();
      expect(cv.educations()).toHaveLength(1);
      expect(cv.skills()).toHaveLength(1);
      expect(cv.languages()).toHaveLength(1);
      expect(cv.enabledSections().skills).toBe(true);
      expect(cv.enabledSections().languages).toBe(true);
    });

    it('no duplica las listas que ya tienen contenido', () => {
      cv.addSkill({ id: '1', name: 'Angular', level: 'expert' });

      importer.apply(parsed());

      expect(cv.skills()).toHaveLength(1);
    });

    it('no cambia la plantilla activa', () => {
      cv.setTemplate('corporate');
      importer.apply(parsed());
      expect(cv.template()).toBe('corporate');
    });

    it('descarta las URL peligrosas del archivo', () => {
      importer.apply(
        parsed({
          personalInfo: {
            firstName: 'María',
            portfolio: 'javascript:alert(1)',
            linkedin: 'https://linkedin.com/in/maria',
          },
        }),
      );

      expect(cv.personalInfo().portfolio).toBe('');
      expect(cv.personalInfo().linkedin).toBe('https://linkedin.com/in/maria');
    });
  });
});

describe('toSafeUrl', () => {
  it('añade el protocolo https a los dominios sin protocolo', () => {
    expect(toSafeUrl('linkedin.com/in/maria')).toBe('https://linkedin.com/in/maria');
  });

  it('descarta los esquemas peligrosos', () => {
    expect(toSafeUrl('javascript:alert(1)')).toBe('');
    expect(toSafeUrl('data:text/html,<script>')).toBe('');
  });

  it('descarta lo que no parece una URL', () => {
    expect(toSafeUrl('maria@correo.com')).toBe('');
    expect(toSafeUrl('texto normal')).toBe('');
    expect(toSafeUrl('')).toBe('');
  });
});
