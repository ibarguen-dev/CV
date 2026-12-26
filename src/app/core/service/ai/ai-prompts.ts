import {
  AIFeature,
  AtsAnalysisData,
  ExtractCvData,
  ImproveExperienceData,
  ImproveSummaryData,
  SuggestSkillsData,
} from '../../../shared/model';

export const AI_FEATURE_META: Record<
  AIFeature,
  { label: string; description: string; streaming: boolean }
> = {
  'improve-summary': {
    label: 'Mejorar resumen con IA',
    description: 'Reescribe tu resumen profesional con logros más claros.',
    streaming: true,
  },
  'improve-experience': {
    label: 'Mejorar descripción con IA',
    description: 'Convierte tu descripción en logros con verbos de acción.',
    streaming: true,
  },
  'suggest-skills': {
    label: 'Sugerir habilidades con IA',
    description: 'Sugiere habilidades coherentes con tu experiencia y formación.',
    streaming: false,
  },
  'ats-analysis': {
    label: 'Analizar con IA',
    description: 'Evalúa tu hoja de vida como lo haría un sistema ATS.',
    streaming: false,
  },
  'extract-cv': {
    label: 'Mejorar con IA',
    description: 'Interpreta el texto de tu hoja de vida y extrae sus datos.',
    streaming: false,
  },
};

const SYSTEM_SUMMARY = `Eres un consultor experto en optimización de hojas de vida para sistemas ATS (Applicant Tracking Systems). Reescribes el "resumen profesional" de una persona en español, de forma clara, concreta y verificable.

Reglas obligatorias:
1. NO inventes información. Usa únicamente los datos que te entrego.
2. NO inventes cifras, porcentajes, nombres de empresas, títulos, fechas, tecnologías, certificaciones ni idiomas que no aparezcan en los datos. Si un dato no está, no lo menciones.
3. Conserva los años de experiencia, el cargo, las empresas y las tecnologías que sí aparecen en el texto original.
4. Escribe en español, en tercera persona y con tono profesional. No uses la voz "yo".
5. Devuelve UN SOLO párrafo de 3 a 5 frases (máximo 120 palabras). Sin listas, sin viñetas, sin saltos de línea, sin markdown, sin emojis.
6. Estructura: perfil y especialidad → experiencia y años → fortalezas y tecnologías clave (solo las que estén en los datos).
7. Devuelve SOLO el texto final, sin comillas, sin prefijos y sin comentarios.`;

const SYSTEM_EXPERIENCE = `Eres un consultor experto en redacción de logros profesionales para hojas de vida que deben superar filtros ATS (Applicant Tracking Systems). Reescribes la descripción de un puesto de trabajo en español, con la técnica de logros: qué se hizo, cómo y con qué resultado.

Reglas obligatorias:
1. NO inventes datos. Usa únicamente la información de entrada (empresa, cargo, descripción actual y contexto).
2. NO inventes métricas, porcentajes, montos, tamaños de equipo, clientes ni tecnologías. Si el texto original no aporta un resultado medible, redacta el logro SIN cifra en lugar de inventarla.
3. Formato: entre 3 y 5 líneas, una por línea. Cada línea empieza con un verbo de acción (Desarrollé, Lideré, Optimicé, Automaticé, Reduje, Implementé, Definí, Coordiné...) y describe un logro o responsabilidad concreta.
4. Cada línea tiene entre 10 y 25 palabras.
5. Usa palabras clave del cargo, de la empresa y de la descripción original: el texto se leerá con un filtro automático de palabras clave.
6. Escribe en español. Sin emojis, sin markdown, sin viñetas, sin guiones, sin numeración, sin encabezados ni comentarios.
7. Devuelve SOLO las líneas de texto, separadas por saltos de línea, y nada más.`;

const SYSTEM_SKILLS = `Eres un consultor experto en selección de personal técnico. Analizas el perfil de una persona y propones habilidades que refuerzan su perfil y que son plausibles según su experiencia y su formación.

Reglas obligatorias:
1. NO inventes datos. Basa cada habilidad únicamente en lo que la persona ya demuestra en sus experiencias o en su formación. Nunca propongas una tecnología, herramienta o método que no aparezca en ninguna parte de los datos de entrada.
2. No repitas habilidades que ya estén en la lista de habilidades actuales.
3. Nivel, según la evidencia de los datos:
   - "beginner": nociones básicas o uso ocasional.
   - "intermediate": autonomía para resolver tareas del rol.
   - "advanced": dominio y resolución de problemas complejos.
   - "expert": referencia técnica, liderazgo del área o certificación explícita en los datos.
   Sé conservador: nunca asignes "expert" sin evidencia clara en los datos.
4. Categoría: una o dos palabras en español y con mayúscula inicial (por ejemplo "Frontend", "Backend", "Herramientas", "Idiomas", "Metodologías"). Si la habilidad no encaja en una categoría, deja la categoría vacía.
5. Devuelve entre 5 y 10 habilidades, ordenadas de más a menos relevante para el puesto.
6. Responde EXCLUSIVAMENTE con un objeto JSON válido que respete el esquema indicado. Sin texto adicional, sin markdown, sin bloques de código.`;

const SYSTEM_ATS = `Eres un analista experto en sistemas ATS (Applicant Tracking Systems). Evalúas una hoja de vida y entregas un informe accionable en español.

Reglas obligatorias:
1. Analiza ÚNICAMENTE el texto de la hoja de vida que te entrego. No inventes información que no esté en ese texto.
2. Si la oferta de empleo viene vacía, haz una evaluación general (sin comparación con ninguna oferta) y deja "keywords" y "missingKeywords" vacías.
3. Puntuaciones: números enteros de 0 a 100.
   - "overall": puntuación global del CV.
   - "formatScore": estructura, secciones, claridad, datos de contacto y ausencia de errores de formato.
   - "contentScore": especificidad de logros, coherencia, uso de palabras clave y calidad de las descripciones.
4. "keywords": palabras clave técnicas y funcionales que la oferta pide y que el CV ya incluye. Escríbelas como aparecen en la oferta.
5. "missingKeywords": palabras clave relevantes de la oferta que NO aparecen en el CV. Si no hay oferta, déjala vacía.
6. "suggestions": entre 3 y 6 sugerencias concretas y accionables en español que la persona pueda aplicar en pocos minutos.
7. Cada sugerencia debe referirse a algo concreto de esta hoja de vida. No des recomendaciones genéricas ni repitas la misma idea.
8. Responde EXCLUSIVAMENTE con un objeto JSON válido que respete el esquema indicado. Sin texto adicional, sin markdown, sin bloques de código.`;

const SYSTEM_EXTRACT = `Eres un asistente que extrae datos estructurados de una hoja de vida en español. Recibes el texto de un CV y devuelves sus datos en un objeto JSON con la estructura indicada.

Reglas obligatorias:
1. NO inventes datos. Copia únicamente la información que aparece en el texto.
2. NO inventes cifras, fechas, empresas, cargos, tecnologías, certificaciones ni idiomas que no estén en el texto. Si un dato no está, deja la cadena vacía.
3. Las fechas van en formato AAAA-MM (por ejemplo, 2022-03). Si solo aparece el año, usa 2022-01. Si el puesto sigue vigente, deja "endDate" vacía y pon "isCurrentRole" a true.
4. No reescribas ni traduzcas las descripciones: cópialas tal cual.
5. Los datos que no aparecen se devuelven como cadenas vacías o listas vacías, nunca como null.
6. Devuelve el JSON con EXACTAMENTE las claves del esquema indicado. Sin texto adicional, sin markdown, sin bloques de código.`;

export const AI_SYSTEM_PROMPTS: Record<AIFeature, string> = {
  'improve-summary': SYSTEM_SUMMARY,
  'improve-experience': SYSTEM_EXPERIENCE,
  'suggest-skills': SYSTEM_SKILLS,
  'ats-analysis': SYSTEM_ATS,
  'extract-cv': SYSTEM_EXTRACT,
};

export const SUGGEST_SKILLS_SCHEMA: PromptApiJsonSchema = {
  type: 'object',
  properties: {
    skills: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: {
            type: 'string',
            description: 'Nombre de la habilidad.',
          },
          level: {
            type: 'string',
            enum: ['beginner', 'intermediate', 'advanced', 'expert'],
            description: 'Nivel de dominio según la evidencia de los datos.',
          },
          category: {
            type: 'string',
            description: 'Categoría breve con mayúscula inicial. Cadena vacía si no aplica.',
          },
          reason: {
            type: 'string',
            description: 'Motivo breve (máximo 15 palabras) de la sugerencia.',
          },
        },
        required: ['name', 'level'],
        additionalProperties: false,
      },
    },
  },
  required: ['skills'],
  additionalProperties: false,
};

export const ATS_ANALYSIS_SCHEMA: PromptApiJsonSchema = {
  type: 'object',
  properties: {
    overall: {
      type: 'integer',
      description: 'Puntuación global de 0 a 100.',
    },
    formatScore: {
      type: 'integer',
      description: 'Puntuación de formato y estructura, de 0 a 100.',
    },
    contentScore: {
      type: 'integer',
      description: 'Puntuación de contenido y logros, de 0 a 100.',
    },
    keywords: {
      type: 'array',
      items: { type: 'string' },
      description: 'Palabras clave de la oferta que ya aparecen en el CV.',
    },
    missingKeywords: {
      type: 'array',
      items: { type: 'string' },
      description: 'Palabras clave de la oferta ausentes del CV.',
    },
    suggestions: {
      type: 'array',
      items: { type: 'string' },
      description: 'Sugerencias accionables en español.',
    },
  },
  required: [
    'overall',
    'formatScore',
    'contentScore',
    'keywords',
    'missingKeywords',
    'suggestions',
  ],
  additionalProperties: false,
};

export const EXTRACT_CV_SCHEMA: PromptApiJsonSchema = {
  type: 'object',
  properties: {
    personalInfo: {
      type: 'object',
      properties: {
        firstName: { type: 'string', description: 'Nombre.' },
        lastName: { type: 'string', description: 'Apellidos.' },
        profession: { type: 'string', description: 'Profesión o cargo principal.' },
        email: { type: 'string', description: 'Correo electrónico.' },
        phone: { type: 'string', description: 'Teléfono.' },
        city: { type: 'string', description: 'Ciudad.' },
        country: { type: 'string', description: 'País.' },
        linkedin: { type: 'string', description: 'Perfil de LinkedIn.' },
        github: { type: 'string', description: 'Perfil de GitHub.' },
        portfolio: { type: 'string', description: 'Sitio web o portafolio.' },
      },
      required: [
        'firstName',
        'lastName',
        'profession',
        'email',
        'phone',
        'city',
        'country',
        'linkedin',
        'github',
        'portfolio',
      ],
      additionalProperties: false,
    },
    summary: { type: 'string', description: 'Resumen profesional o perfil.' },
    experiences: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          company: { type: 'string', description: 'Empresa.' },
          position: { type: 'string', description: 'Cargo.' },
          location: { type: 'string', description: 'Ubicación.' },
          startDate: { type: 'string', description: 'Inicio en AAAA-MM.' },
          endDate: { type: 'string', description: 'Fin en AAAA-MM. Vacío si sigue vigente.' },
          isCurrentRole: { type: 'boolean', description: 'true si el puesto sigue vigente.' },
          description: { type: 'string', description: 'Descripción del puesto.' },
        },
        required: [
          'company',
          'position',
          'location',
          'startDate',
          'endDate',
          'isCurrentRole',
          'description',
        ],
        additionalProperties: false,
      },
    },
    education: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          institution: { type: 'string', description: 'Institución.' },
          degree: { type: 'string', description: 'Titulación.' },
          field: { type: 'string', description: 'Campo de estudio.' },
          startDate: { type: 'string', description: 'Inicio en AAAA-MM.' },
          endDate: { type: 'string', description: 'Fin en AAAA-MM. Vacío si sigue vigente.' },
          isCurrent: { type: 'boolean', description: 'true si la formación sigue vigente.' },
          description: { type: 'string', description: 'Descripción de la formación.' },
          location: { type: 'string', description: 'Ubicación.' },
        },
        required: [
          'institution',
          'degree',
          'field',
          'startDate',
          'endDate',
          'isCurrent',
          'description',
          'location',
        ],
        additionalProperties: false,
      },
    },
    skills: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string', description: 'Nombre de la habilidad.' },
          level: {
            type: 'string',
            enum: ['beginner', 'intermediate', 'advanced', 'expert'],
            description: 'Nivel según la evidencia del texto.',
          },
          category: {
            type: 'string',
            description: 'Categoría breve. Cadena vacía si no aplica.',
          },
        },
        required: ['name', 'level', 'category'],
        additionalProperties: false,
      },
    },
    languages: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string', description: 'Nombre del idioma.' },
          level: { type: 'string', description: 'Nivel (A1, B2, Nativo…).' },
        },
        required: ['name', 'level'],
        additionalProperties: false,
      },
    },
    projects: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string', description: 'Nombre del proyecto.' },
          description: { type: 'string', description: 'Descripción del proyecto.' },
          url: { type: 'string', description: 'Enlace del proyecto.' },
          github: { type: 'string', description: 'Repositorio de GitHub.' },
          startDate: { type: 'string', description: 'Inicio en AAAA-MM.' },
          endDate: { type: 'string', description: 'Fin en AAAA-MM. Vacío si sigue vigente.' },
          technologies: {
            type: 'array',
            items: { type: 'string' },
            description: 'Tecnologías usadas.',
          },
        },
        required: ['name', 'description', 'url', 'github', 'startDate', 'endDate', 'technologies'],
        additionalProperties: false,
      },
    },
    references: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string', description: 'Nombre de la persona.' },
          position: { type: 'string', description: 'Cargo de la persona.' },
          company: { type: 'string', description: 'Empresa.' },
          relationship: { type: 'string', description: 'Relación (jefe, colega, profesor…).' },
          email: { type: 'string', description: 'Correo de la persona.' },
          phone: { type: 'string', description: 'Teléfono de la persona.' },
        },
        required: ['name', 'position', 'company', 'relationship', 'email', 'phone'],
        additionalProperties: false,
      },
    },
    certifications: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string', description: 'Nombre de la certificación.' },
          issuer: { type: 'string', description: 'Entidad emisora.' },
          date: { type: 'string', description: 'Fecha en AAAA-MM.' },
          credentialId: { type: 'string', description: 'Identificador de la credencial.' },
          url: { type: 'string', description: 'Enlace de verificación.' },
        },
        required: ['name', 'issuer', 'date', 'credentialId', 'url'],
        additionalProperties: false,
      },
    },
  },
  required: [
    'personalInfo',
    'summary',
    'experiences',
    'education',
    'skills',
    'languages',
    'projects',
    'references',
    'certifications',
  ],
  additionalProperties: false,
};

export const JSON_ONLY_INSTRUCTION = `Responde EXCLUSIVAMENTE con un objeto JSON válido que cumpla la siguiente estructura, sin texto adicional, sin markdown y sin bloques de código:
{
  "skills": [
    { "name": "...", "level": "beginner|intermediate|advanced|expert", "category": "...", "reason": "..." }
  ]
}`;

export const JSON_ONLY_INSTRUCTION_ATS = `Responde EXCLUSIVAMENTE con un objeto JSON válido que cumpla la siguiente estructura, sin texto adicional, sin markdown y sin bloques de código:
{
  "overall": 0,
  "formatScore": 0,
  "contentScore": 0,
  "keywords": ["..."],
  "missingKeywords": ["..."],
  "suggestions": ["..."]
}`;

export const JSON_ONLY_INSTRUCTION_EXTRACT = `Responde EXCLUSIVAMENTE con un objeto JSON válido que cumpla la siguiente estructura, sin texto adicional, sin markdown y sin bloques de código:
{
  "personalInfo": {
    "firstName": "...", "lastName": "...", "profession": "...", "email": "...",
    "phone": "...", "city": "...", "country": "...",
    "linkedin": "...", "github": "...", "portfolio": "..."
  },
  "summary": "...",
  "experiences": [
    { "company": "...", "position": "...", "location": "...", "startDate": "AAAA-MM", "endDate": "AAAA-MM", "isCurrentRole": true, "description": "..." }
  ],
  "education": [
    { "institution": "...", "degree": "...", "field": "...", "startDate": "AAAA-MM", "endDate": "AAAA-MM", "isCurrent": false, "description": "...", "location": "..." }
  ],
  "skills": [
    { "name": "...", "level": "beginner|intermediate|advanced|expert", "category": "..." }
  ],
  "languages": [
    { "name": "...", "level": "..." }
  ],
  "projects": [
    { "name": "...", "description": "...", "url": "...", "github": "...", "startDate": "AAAA-MM", "endDate": "AAAA-MM", "technologies": ["..."] }
  ],
  "references": [
    { "name": "...", "position": "...", "company": "...", "relationship": "...", "email": "...", "phone": "..." }
  ],
  "certifications": [
    { "name": "...", "issuer": "...", "date": "AAAA-MM", "credentialId": "...", "url": "..." }
  ]
}`;

export const REGENERATION_HINTS: readonly string[] = [
  '',
  ' Genera una variante distinta a la anterior, con otro enfoque y otras palabras.',
  ' Genera una variante distinta a la anterior, más concisa y con un énfasis diferente.',
  ' Genera una variante distinta a la anterior, con un tono más técnico y más orientado a logros.',
];

export function regenerationHint(variant: number): string {
  if (variant <= 0) return '';
  return REGENERATION_HINTS[variant % REGENERATION_HINTS.length];
}

function joinParts(parts: Array<string | undefined | null>): string {
  return parts.filter((p): p is string => !!p && p.trim().length > 0).join('\n\n');
}

function safe(value: unknown): string {
  if (value === null || value === undefined) return '';
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  return '';
}

function contextBlock(context?: string): string {
  const text = safe(context);
  if (!text) return '';
  return `Contexto adicional proporcionado por la persona:\n"""\n${text}\n"""`;
}

export function buildUserPrompt(
  feature: AIFeature,
  data:
    | ImproveSummaryData
    | ImproveExperienceData
    | SuggestSkillsData
    | AtsAnalysisData
    | ExtractCvData,
): string {
  switch (feature) {
    case 'improve-summary': {
      const d = data as ImproveSummaryData;
      return joinParts([
        `Profesión: ${safe(d.profession) || '(sin especificar)'}`,
        `Resumen profesional actual:\n"""\n${safe(d.currentSummary)}\n"""`,
        contextBlock(d.context),
        'Devuelve el resumen profesional mejorado en español, siguiendo todas las reglas.',
      ]);
    }

    case 'improve-experience': {
      const d = data as ImproveExperienceData;
      return joinParts([
        `Empresa: ${safe(d.company) || '(sin especificar)'}`,
        `Cargo: ${safe(d.position) || '(sin especificar)'}`,
        `Descripción actual del puesto:\n"""\n${safe(d.currentDescription)}\n"""`,
        contextBlock(d.context),
        'Devuelve la descripción del puesto mejorada en español, siguiendo todas las reglas.',
      ]);
    }

    case 'suggest-skills': {
      const d = data as SuggestSkillsData;
      const experiences = (d.experiences ?? [])
        .map((e, i) => {
          const head = `${i + 1}. ${safe(e.company) || '(sin empresa)'} — ${safe(e.position) || '(sin cargo)'}`;
          const desc = safe(e.description);
          return desc ? `${head}\n   ${desc}` : head;
        })
        .join('\n');
      const education = (d.education ?? [])
        .map(
          (e, i) =>
            `${i + 1}. ${safe(e.degree) || '(sin titulación)'} en ${safe(e.field) || '(sin campo)'}`,
        )
        .join('\n');
      const current = (d.currentSkills ?? [])
        .map((s) => safe(s))
        .filter(Boolean)
        .join(', ');

      return joinParts([
        `Profesión: ${safe(d.profession) || '(sin especificar)'}`,
        experiences ? `Experiencias:\n${experiences}` : '',
        education ? `Formación:\n${education}` : '',
        current ? `Habilidades actuales (no las repitas): ${current}` : '',
        'Devuelve las habilidades sugeridas en el formato JSON solicitado.',
      ]);
    }

    case 'ats-analysis': {
      const d = data as AtsAnalysisData;
      const job = safe(d.jobDescription);
      return joinParts([
        `Hoja de vida:\n"""\n${safe(d.resumeText)}\n"""`,
        `Oferta de empleo (puede estar vacía):\n"""\n${job}\n"""`,
        'Analiza la hoja de vida y devuelve el informe en el formato JSON solicitado.',
      ]);
    }

    case 'extract-cv': {
      const d = data as ExtractCvData;
      return joinParts([
        `Hoja de vida:\n"""\n${safe(d.resumeText)}\n"""`,
        'Extrae los datos de la hoja de vida y devuélvelos en el formato JSON solicitado.',
      ]);
    }

    default:
      return '';
  }
}

export function stripCodeFences(raw: string): string {
  const trimmed = (raw ?? '').trim();
  const fence = /^```(?:json|JSON)?\s*([\s\S]*?)\s*```$/.exec(trimmed);
  return fence ? fence[1].trim() : trimmed;
}

export function parseJsonResponse<T>(raw: string): T | null {
  const cleaned = stripCodeFences(raw);
  if (!cleaned) return null;

  try {
    return JSON.parse(cleaned) as T;
  } catch {}

  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start >= 0 && end > start) {
    try {
      return JSON.parse(cleaned.slice(start, end + 1)) as T;
    } catch {
      return null;
    }
  }

  return null;
}
