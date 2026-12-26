import { parseDateToYm, parseResumeText } from './resume-parser';


const CV = `MARÍA GARCÍA
Desarrolladora Full Stack
Bogotá, Colombia
maria.garcia@correo.com | +57 300 000 0000
linkedin.com/in/maria-garcia | github.com/maria-garcia

PERFIL PROFESIONAL
Ingeniera de software con 5 años de experiencia en aplicaciones web.

EXPERIENCIA PROFESIONAL
Full Stack Developer | Acme S.A.
Mar 2022 - Actualidad | Bogotá
Liderazgo técnico de un equipo de 4 personas. Stack: Angular, NestJS.

Frontend Developer | Globant
Ene 2020 - Feb 2022 | Remoto
Migración de monolito legacy a micro-frontends.

EDUCACIÓN
Ingeniería de Sistemas, Computación | Universidad Nacional
2016 - 2020 | Bogotá
Tesis en optimización de consultas SQL.

HABILIDADES
Frontend: Angular, React, TypeScript
Backend: NestJS, PostgreSQL

IDIOMAS
Español - Nativo
Inglés - B2

PROYECTOS
Open Source Resume Builder
2024
Editor de CV en Angular + NestJS
https://example.dev
Stack: Angular, NestJS, PostgreSQL, Tailwind

REFERENCIAS
Carlos Ramírez - Engineering Manager, Acme S.A.
Jefe directo durante 3 años
carlos.ramirez@acme.com | +57 301 111 2233

CERTIFICACIONES
AWS Certified Solutions Architect | Amazon Web Services
May 2023
AWS-9921-XY
https://verify.example.com/maria
`;

describe('parseResumeText', () => {
  const parsed = parseResumeText(CV);

  describe('datos personales', () => {
    it('detecta el nombre y lo normaliza a mayúscula inicial', () => {
      expect(parsed.personalInfo.firstName).toBe('María');
      expect(parsed.personalInfo.lastName).toBe('García');
    });

    it('detecta el contacto y la ubicación', () => {
      expect(parsed.personalInfo.email).toBe('maria.garcia@correo.com');
      expect(parsed.personalInfo.phone).toBe('+57 300 000 0000');
      expect(parsed.personalInfo.city).toBe('Bogotá');
      expect(parsed.personalInfo.country).toBe('Colombia');
      expect(parsed.personalInfo.linkedin).toBe('linkedin.com/in/maria-garcia');
      expect(parsed.personalInfo.github).toBe('github.com/maria-garcia');
    });

    it('no se inventa un portfolio que no está en la cabecera', () => {
      
      expect(parsed.personalInfo.portfolio).toBeUndefined();
    });
  });

  describe('secciones', () => {
    it('extrae el resumen profesional', () => {
      expect(parsed.summary).toContain('Ingeniera de software');
    });

    it('extrae las experiencias con cargo, empresa, fechas y ubicación', () => {
      expect(parsed.experiences).toHaveLength(2);

      const [first, second] = parsed.experiences;
      expect(first.position).toBe('Full Stack Developer');
      expect(first.company).toBe('Acme S.A.');
      expect(first.startDate).toBe('2022-03');
      expect(first.endDate).toBeNull();
      expect(first.isCurrentRole).toBe(true);
      expect(first.location).toBe('Bogotá');

      expect(second.company).toBe('Globant');
      expect(second.startDate).toBe('2020-01');
      expect(second.endDate).toBe('2022-02');
      expect(second.isCurrentRole).toBe(false);
    });

    it('extrae la formación con titulación, campo e institución', () => {
      expect(parsed.education).toHaveLength(1);
      expect(parsed.education[0].institution).toBe('Universidad Nacional');
      expect(parsed.education[0].degree).toBe('Ingeniería de Sistemas');
      expect(parsed.education[0].field).toBe('Computación');
      expect(parsed.education[0].startDate).toBe('2016-01');
    });

    it('extrae las habilidades con su categoría', () => {
      const angular = parsed.skills.find((s) => s.name === 'Angular');
      expect(angular?.category).toBe('Frontend');

      const nest = parsed.skills.find((s) => s.name === 'NestJS');
      expect(nest?.category).toBe('Backend');
    });

    it('extrae los idiomas con su nivel', () => {
      expect(parsed.languages).toContainEqual({ name: 'Español', level: 'Nativo' });
      expect(parsed.languages).toContainEqual({ name: 'Inglés', level: 'B2' });
    });

    it('extrae los proyectos y sus tecnologías (no la descripción)', () => {
      expect(parsed.projects).toHaveLength(1);
      expect(parsed.projects[0].name).toBe('Open Source Resume Builder');
      expect(parsed.projects[0].technologies).toEqual([
        'Angular',
        'NestJS',
        'PostgreSQL',
        'Tailwind',
      ]);
      expect(parsed.projects[0].description).not.toContain('Stack:');
      expect(parsed.projects[0].url).toBe('https://example.dev');
    });

    it('extrae las referencias con cargo, empresa y contacto', () => {
      expect(parsed.references).toHaveLength(1);
      const [reference] = parsed.references;
      expect(reference.name).toBe('Carlos Ramírez');
      expect(reference.position).toBe('Engineering Manager');
      expect(reference.company).toBe('Acme S.A.');
      expect(reference.email).toBe('carlos.ramirez@acme.com');
      expect(reference.phone).toBe('+57 301 111 2233');
    });

    it('no parte la certificación cuando el identificador parece una fecha', () => {
      expect(parsed.certifications).toHaveLength(1);
      const [certification] = parsed.certifications;
      expect(certification.name).toBe('AWS Certified Solutions Architect');
      expect(certification.issuer).toBe('Amazon Web Services');
      expect(certification.date).toBe('2023-05');
      expect(certification.credentialId).toBe('AWS-9921-XY');
      expect(certification.url).toBe('https://verify.example.com/maria');
    });
  });

  it('devuelve todo vacío con un texto sin información', () => {
    const empty = parseResumeText('texto sin nada útil');
    expect(empty.experiences).toEqual([]);
    expect(empty.education).toEqual([]);
    expect(empty.skills).toEqual([]);
    expect(empty.summary).toBe('');
  });

  describe('texto sin líneas en blanco (como sale de un PDF)', () => {
    const plano = `MARÍA GARCÍA
Desarrolladora Full Stack
Bogotá, Colombia
maria.garcia@correo.com
PERFIL PROFESIONAL
Ingeniera de software.
EXPERIENCIA PROFESIONAL
Full Stack Developer | Acme S.A.
Mar 2022 - Actualidad | Bogotá
Liderazgo técnico de un equipo.
Frontend Developer | Globant
Ene 2020 - Feb 2022 | Remoto
Migración de un monolito.
HABILIDADES
Frontend: Angular
REFERENCIAS
Carlos Ramírez - Engineering Manager, Acme S.A.
Jefe directo durante 3 años
carlos.ramirez@acme.com`;

    const parsedPlano = parseResumeText(plano);

    it('encuentra la sección aunque no haya líneas en blanco', () => {
      expect(parsedPlano.summary).toBe('Ingeniera de software.');
      expect(parsedPlano.skills).toContainEqual(
        expect.objectContaining({ name: 'Angular', category: 'Frontend' }),
      );
    });

    it('detecta la profesión y no la confunde con el nombre', () => {
      expect(parsedPlano.personalInfo.firstName).toBe('María');
      expect(parsedPlano.personalInfo.profession).toBe('Desarrolladora Full Stack');
    });

    it('separa las dos experiencias', () => {
      expect(parsedPlano.experiences).toHaveLength(2);
      expect(parsedPlano.experiences[0].company).toBe('Acme S.A.');
      expect(parsedPlano.experiences[0].description).toBe(
        'Liderazgo técnico de un equipo.',
      );
      expect(parsedPlano.experiences[1].company).toBe('Globant');
      expect(parsedPlano.experiences[1].description).toBe('Migración de un monolito.');
    });

    it('separa las referencias por el nombre de la persona', () => {
      expect(parsedPlano.references).toHaveLength(1);
      expect(parsedPlano.references[0].name).toBe('Carlos Ramírez');
      expect(parsedPlano.references[0].position).toBe('Engineering Manager');
    });
  });
});

describe('parseDateToYm', () => {
  it('normaliza los formatos habituales a YYYY-MM', () => {
    expect(parseDateToYm('2020')).toBe('2020-01');
    expect(parseDateToYm('2020-03')).toBe('2020-03');
    expect(parseDateToYm('03/2020')).toBe('2020-03');
    expect(parseDateToYm('marzo de 2020')).toBe('2020-03');
    expect(parseDateToYm('mar 2022')).toBe('2022-03');
  });

  it('devuelve null si no reconoce la fecha', () => {
    expect(parseDateToYm('')).toBeNull();
    expect(parseDateToYm('sin fecha')).toBeNull();
  });

  it('rechaza años imposibles (un identificador no es una fecha)', () => {
    expect(parseDateToYm('9921')).toBeNull();
  });
});
