import { AtsScore, SkillLevel } from '../../../shared/model';
import {
  AI_FEATURE_META,
  AI_SYSTEM_PROMPTS,
  ATS_ANALYSIS_SCHEMA,
  EXTRACT_CV_SCHEMA,
  SUGGEST_SKILLS_SCHEMA,
  buildUserPrompt,
  parseJsonResponse,
  regenerationHint,
  stripCodeFences,
} from './ai-prompts';

const SKILL_LEVELS: SkillLevel[] = ['beginner', 'intermediate', 'advanced', 'expert'];

const ALLOWED_SCHEMA_KEYS = new Set([
  'type',
  'description',
  'properties',
  'items',
  'required',
  'enum',
  'additionalProperties',
]);

describe('ai-prompts', () => {
  describe('system prompts', () => {
    it('cada feature tiene su propio system prompt', () => {
      const features = Object.keys(AI_SYSTEM_PROMPTS);
      expect(features.sort()).toEqual(
        [
          'ats-analysis',
          'extract-cv',
          'improve-experience',
          'improve-summary',
          'suggest-skills',
        ].sort(),
      );

      const values = Object.values(AI_SYSTEM_PROMPTS);
      expect(new Set(values).size).toBe(values.length);
    });

    it('todos prohíben inventar información y exigen español', () => {
      for (const prompt of Object.values(AI_SYSTEM_PROMPTS)) {
        expect(prompt.toLowerCase()).toContain('no inventes');
        expect(prompt.toLowerCase()).toContain('español');
      }
    });
  });

  describe('buildUserPrompt', () => {
    it('incluye la profesión y el resumen actual', () => {
      const prompt = buildUserPrompt('improve-summary', {
        currentSummary: 'Resumen original',
        profession: 'Diseñadora UX',
      });

      expect(prompt).toContain('Diseñadora UX');
      expect(prompt).toContain('Resumen original');
    });

    it('incluye empresa, cargo y descripción', () => {
      const prompt = buildUserPrompt('improve-experience', {
        company: 'Acme',
        position: 'Frontend Dev',
        currentDescription: 'Construí cosas',
      });

      expect(prompt).toContain('Acme');
      expect(prompt).toContain('Frontend Dev');
      expect(prompt).toContain('Construí cosas');
    });

    it('incluye experiencias, formación y habilidades actuales', () => {
      const prompt = buildUserPrompt('suggest-skills', {
        profession: 'Full Stack',
        experiences: [{ company: 'Acme', position: 'Dev', description: 'Angular' }],
        education: [{ degree: 'Ingeniería', field: 'Sistemas' }],
        currentSkills: ['TypeScript'],
      });

      expect(prompt).toContain('Acme');
      expect(prompt).toContain('Angular');
      expect(prompt).toContain('Ingeniería');
      expect(prompt).toContain('Sistemas');
      expect(prompt).toContain('TypeScript');
    });

    it('no rompe cuando la lista de habilidades actuales está vacía', () => {
      const prompt = buildUserPrompt('suggest-skills', {
        profession: 'Full Stack',
        experiences: [],
        education: [],
        currentSkills: [],
      });

      expect(prompt).toContain('Full Stack');
      expect(prompt).not.toContain('undefined');
    });

    it('incluye la hoja de vida y la oferta en el análisis ATS', () => {
      const prompt = buildUserPrompt('ats-analysis', {
        resumeText: 'CONTENIDO DEL CV',
        jobDescription: 'CONTENIDO DE LA OFERTA',
      });

      expect(prompt).toContain('CONTENIDO DEL CV');
      expect(prompt).toContain('CONTENIDO DE LA OFERTA');
    });

    it('no emite undefined ni [object Object] en ninguna feature', () => {
      const prompts = [
        buildUserPrompt('improve-summary', { currentSummary: '', profession: '' }),
        buildUserPrompt('improve-experience', {
          company: '',
          position: '',
          currentDescription: '',
        }),
        buildUserPrompt('suggest-skills', {
          profession: '',
          experiences: [{ company: '', position: '', description: '' }],
          education: [{ degree: '', field: '' }],
        }),
        buildUserPrompt('ats-analysis', { resumeText: '', jobDescription: '' }),
        buildUserPrompt('extract-cv', { resumeText: '' }),
      ];

      for (const prompt of prompts) {
        expect(prompt).not.toContain('undefined');
        expect(prompt).not.toContain('[object Object]');
      }
    });

    it('incluye el texto de la hoja de vida al pedir la extracción', () => {
      const prompt = buildUserPrompt('extract-cv', {
        resumeText: 'CONTENIDO DEL CV',
      });

      expect(prompt).toContain('CONTENIDO DEL CV');
    });
  });

  describe('JSON Schemas', () => {
    it('el schema de skills ata el enum al SkillLevel del modelo', () => {
      const items = SUGGEST_SKILLS_SCHEMA.properties?.['skills']?.items;
      expect(items?.required).toContain('name');
      expect(items?.required).toContain('level');
      expect(items?.properties?.['level']?.enum).toEqual(SKILL_LEVELS);
    });

    it('el schema de ATS tiene exactamente las claves de AtsScore', () => {
      const atsKeys: Array<keyof AtsScore> = [
        'overall',
        'formatScore',
        'contentScore',
        'keywords',
        'missingKeywords',
        'suggestions',
      ];
      expect(Object.keys(ATS_ANALYSIS_SCHEMA.properties ?? {}).sort()).toEqual(atsKeys.sort());
    });

    it('no usa keywords de JSON Schema que Gemini no soporta de forma fiable', () => {
      const unsupported = ['minimum', 'maximum', 'oneOf', 'pattern', '$ref', 'allOf'];

      const checkSchema = (schema: PromptApiJsonSchema): void => {
        for (const key of Object.keys(schema)) {
          expect(unsupported).not.toContain(key);
          expect(ALLOWED_SCHEMA_KEYS.has(key)).toBe(true);
        }
        if (schema.properties) {
          for (const prop of Object.values(schema.properties)) checkSchema(prop);
        }
        if (schema.items) checkSchema(schema.items);
      };

      checkSchema(SUGGEST_SKILLS_SCHEMA);
      checkSchema(ATS_ANALYSIS_SCHEMA);
      checkSchema(EXTRACT_CV_SCHEMA);
    });

    it('el schema de extracción cubre todas las secciones del CV', () => {
      const properties = Object.keys(EXTRACT_CV_SCHEMA.properties ?? {}).sort();
      expect(properties).toEqual(
        [
          'certifications',
          'education',
          'experiences',
          'languages',
          'personalInfo',
          'projects',
          'references',
          'skills',
          'summary',
        ].sort(),
      );
    });
  });

  describe('parseo de la respuesta', () => {
    it('stripCodeFences quita las vallas de markdown', () => {
      expect(stripCodeFences('```json\n{"a":1}\n```')).toBe('{"a":1}');
      expect(stripCodeFences('```\ntexto\n```')).toBe('texto');
      expect(stripCodeFences('  texto plano  ')).toBe('texto plano');
    });

    it('parseJsonResponse parsea JSON directo', () => {
      expect(parseJsonResponse<{ a: number }>('{"a":1}')).toEqual({ a: 1 });
    });

    it('parseJsonResponse recorta texto alrededor del JSON', () => {
      expect(parseJsonResponse<{ a: number }>('Aquí tienes: {"a":1} — listo')).toEqual({ a: 1 });
    });

    it('parseJsonResponse devuelve null ante basura', () => {
      expect(parseJsonResponse('nada que ver')).toBeNull();
      expect(parseJsonResponse('')).toBeNull();
    });
  });

  describe('regenerationHint', () => {
    it('la primera variante no añade nada', () => {
      expect(regenerationHint(0)).toBe('');
    });

    it('las variantes posteriores piden un enfoque distinto', () => {
      expect(regenerationHint(1)).toContain('variante distinta');
      expect(regenerationHint(2)).toContain('variante distinta');
    });
  });
});
