import { PdfCv } from './pdf-design';
import { fileNameFor } from './pdf-exporter';
import { PDF_DESIGNS, pdfDesignFor } from './pdf-design';
import { CvTemplate } from '../../../shared/model';

const CV: PdfCv = {
  personalInfo: {
    firstName: 'María',
    lastName: 'García',
    profession: 'Desarrolladora Full Stack',
    email: 'maria@correo.com',
    phone: '+57 300 000 0000',
    city: 'Bogotá',
    country: 'Colombia',
    linkedin: '',
    portfolio: '',
  },
  summary: 'Ingeniera de software.',
  experiences: [],
  education: [],
  skills: [],
  languages: [],
  projects: [],
};

describe('fileNameFor', () => {
  it('arma el nombre con el nombre y el apellido', () => {
    expect(fileNameFor(CV)).toBe('CV-Maria-Garcia.pdf');
  });

  it('quita los acentos', () => {
    expect(fileNameFor(CV)).not.toContain('_');
  });

  it('usa un nombre genérico si no hay nombre', () => {
    const cv = { ...CV, personalInfo: { ...CV.personalInfo, firstName: '', lastName: '' } };
    expect(fileNameFor(cv)).toBe('CV.pdf');
  });

  it('descarta los caracteres que no valen en un archivo', () => {
    const cv = {
      ...CV,
      personalInfo: { ...CV.personalInfo, firstName: 'Ana/Ana', lastName: 'Pérez!' },
    };
    expect(fileNameFor(cv)).toBe('CV-Ana_Ana-Perez.pdf');
  });
});

describe('pdfDesignFor', () => {
  const plantillas: CvTemplate[] = ['modern', 'classic', 'minimal', 'professional', 'geometric'];

  it('tiene un diseño para cada plantilla', () => {
    for (const plantilla of plantillas) {
      expect(pdfDesignFor(plantilla)).toBeTruthy();
    }
  });

  it('devuelve null para una plantilla sin diseño (usa la captura)', () => {
    expect(pdfDesignFor('inventada' as CvTemplate)).toBeNull();
  });

  it('los colores son RGB válidos', () => {
    for (const diseño of Object.values(PDF_DESIGNS)) {
      const colores = [
        diseño.pageBg,
        diseño.sidebarBg,
        diseño.mainText,
        diseño.mutedText,
        diseño.headingText,
        diseño.accent,
        diseño.accentAlt,
        diseño.onAccent,
        diseño.nameText,
        diseño.headerBandBg,
      ];
      for (const color of colores) {
        expect(color).toHaveLength(3);
        for (const canal of color) {
          expect(canal).toBeGreaterThanOrEqual(0);
          expect(canal).toBeLessThanOrEqual(255);
        }
      }
    }
  });

  it('las plantillas con barra lateral la declaran con ancho', () => {
    for (const diseño of Object.values(PDF_DESIGNS)) {
      if (diseño.layout === 'sidebar') {
        expect(diseño.sidebarWidth).toBeGreaterThan(40);
        expect(diseño.sidebarWidth).toBeLessThan(100);
      }
    }
  });
});
