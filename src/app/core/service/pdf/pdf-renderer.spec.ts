import { PDF_DESIGNS, PdfCv } from './pdf-design';
import { PdfRenderer } from './pdf-renderer';

const CV: PdfCv = {
  personalInfo: {
    firstName: 'María',
    lastName: 'García',
    profession: 'Desarrolladora Full Stack',
    email: 'maria@correo.com',
    phone: '+57 300 000 0000',
    city: 'Bogotá',
    country: 'Colombia',
    linkedin: 'linkedin.com/in/maria',
    portfolio: 'maria.dev',
  },
  summary: 'Ingeniera de software con 5 años de experiencia en aplicaciones web.',
  experiences: [
    {
      id: '1',
      company: 'Acme S.A.',
      position: 'Full Stack Developer',
      location: 'Bogotá',
      startDate: '2022-03',
      endDate: null,
      isCurrentRole: true,
      description: 'Liderazgo técnico de un equipo de 4 personas.',
    },
  ],
  education: [
    {
      id: '1',
      institution: 'Universidad Nacional',
      degree: 'Ingeniería de Sistemas',
      field: 'Computación',
      startDate: '2016-01',
      endDate: '2020-12',
      isCurrent: false,
      description: 'Tesis en optimización de consultas SQL.',
    },
  ],
  skills: [{ id: '1', name: 'Angular', level: 'expert', category: 'Frontend' }],
  languages: [{ id: '1', name: 'Español', level: 'Nativo' }],
  projects: [
    {
      id: '1',
      name: 'Open Source Resume Builder',
      description: 'Editor de CV en Angular.',
      url: 'https://example.dev',
      technologies: ['Angular', 'Tailwind'],
      startDate: '2024-01',
      endDate: null,
    },
  ],
};

describe('PdfRenderer', () => {
  it('genera un PDF válido de una página', () => {
    const doc = new PdfRenderer(PDF_DESIGNS.modern).render(CV);

    expect(doc.getNumberOfPages()).toBe(1);
    const salida = doc.output('arraybuffer');
    expect(salida.byteLength).toBeGreaterThan(1000);
  });

  it('el PDF es un documento real (empieza por %PDF)', () => {
    const doc = new PdfRenderer(PDF_DESIGNS.classic).render(CV);
    const texto = new TextDecoder('latin1').decode(doc.output('arraybuffer'));

    expect(texto.startsWith('%PDF-')).toBe(true);
    expect(texto).toContain('%%EOF');
  });

  it('salta de página cuando el contenido no cabe', () => {
    const muchas = Array.from({ length: 14 }, (_, i) => ({
      id: String(i),
      company: `Empresa ${i}`,
      position: `Puesto ${i}`,
      location: 'Bogotá',
      startDate: '2020-01',
      endDate: '2021-01',
      isCurrentRole: false,
      description:
        'Una descripción suficientemente larga para ocupar varias líneas en el PDF generado y forzar el salto de página.',
    }));

    const doc = new PdfRenderer(PDF_DESIGNS.minimal).render({ ...CV, experiences: muchas });

    expect(doc.getNumberOfPages()).toBeGreaterThan(1);
  });

  it('cada plantilla genera un PDF sin errores', () => {
    for (const diseño of Object.values(PDF_DESIGNS)) {
      const doc = new PdfRenderer(diseño).render(CV);
      expect(doc.getNumberOfPages()).toBeGreaterThanOrEqual(1);
      expect(doc.output('arraybuffer').byteLength).toBeGreaterThan(1000);
    }
  });

  it('no falla con un CV vacío', () => {
    const vacio: PdfCv = {
      personalInfo: {
        firstName: '',
        lastName: '',
        profession: '',
        email: '',
        phone: '',
        city: '',
        country: '',
        linkedin: '',
        portfolio: '',
      },
      summary: '',
      experiences: [],
      education: [],
      skills: [],
      languages: [],
      projects: [],
    };

    const doc = new PdfRenderer(PDF_DESIGNS.modern).render(vacio);

    expect(doc.getNumberOfPages()).toBe(1);
  });
});
