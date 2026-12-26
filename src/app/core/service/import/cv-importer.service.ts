import { Injectable, inject } from '@angular/core';
import {
  Certification,
  Education,
  Experience,
  Language,
  ParsedResume,
  PersonalInfo,
  Project,
  Reference,
  Skill,
} from '../../../shared/model';
import { parseResumeText } from '../../utils/resume-parser';
import {
  ResumeFileKind,
  detectResumeFileKind,
  extractResumeText,
  validateResumeFile,
} from '../../utils/resume-file-reader';
import { isSafeHttpUrl } from '../../utils/safe-url';
import { CvBuilder } from '../cv-builder/cv-builder';


@Injectable({ providedIn: 'root' })
export class CvImporter {
  private readonly cv = inject(CvBuilder);

  
  async analyze(file: File): Promise<ImportAnalysis> {
    const error = await validateResumeFile(file);
    if (error) throw new Error(error);

    let text: string;
    try {
      text = await extractResumeText(file);
    } catch (err) {
      
      
      const message = err instanceof Error ? err.message : '';
      if (/capa de texto/i.test(message)) throw err;
      throw new Error(
        'No se pudo leer el archivo. Si es un PDF, comprueba que tenga texto seleccionable (no un escaneo).',
      );
    }

    if (!text.trim()) {
      throw new Error('El archivo no contiene texto legible.');
    }

    return {
      fileName: file.name,
      kind: detectResumeFileKind(file) ?? 'text',
      text,
      parsed: parseResumeText(text),
    };
  }

  
  plan(parsed: ParsedResume): ImportPlanItem[] {
    const items: ImportPlanItem[] = [];
    const current = this.cv.personalInfo();

    const personalFields: Array<{
      key: keyof PersonalInfo;
      label: string;
      url?: boolean;
    }> = [
      { key: 'firstName', label: 'Nombre' },
      { key: 'lastName', label: 'Apellidos' },
      { key: 'profession', label: 'Profesión' },
      { key: 'email', label: 'Email' },
      { key: 'phone', label: 'Teléfono' },
      { key: 'city', label: 'Ciudad' },
      { key: 'country', label: 'País' },
      { key: 'linkedin', label: 'LinkedIn', url: true },
      { key: 'github', label: 'GitHub', url: true },
      { key: 'portfolio', label: 'Portfolio', url: true },
    ];

    for (const field of personalFields) {
      const incoming = field.url
        ? toSafeUrl(readField(parsed.personalInfo, field.key))
        : readField(parsed.personalInfo, field.key).trim();
      if (!incoming) continue;

      const existing = (current[field.key] ?? '').toString().trim();
      items.push({
        key: `personalInfo.${String(field.key)}`,
        label: field.label,
        detail: incoming,
        action: existing ? 'keep' : 'fill',
        reason: existing ? `Ya tienes «${existing}»` : undefined,
      });
    }

    const summary = parsed.summary.trim();
    if (summary) {
      const existing = this.cv.summary().trim();
      items.push({
        key: 'summary',
        label: 'Resumen profesional',
        detail: summary,
        action: existing ? 'keep' : 'fill',
        reason: existing ? 'Ya tienes un resumen' : undefined,
      });
    }

    const lists: Array<{ key: string; label: string; count: number }> = [
      { key: 'experiences', label: 'Experiencias', count: parsed.experiences.length },
      { key: 'education', label: 'Educación', count: parsed.education.length },
      { key: 'skills', label: 'Habilidades', count: parsed.skills.length },
      { key: 'languages', label: 'Idiomas', count: parsed.languages.length },
      { key: 'projects', label: 'Proyectos', count: parsed.projects.length },
      { key: 'references', label: 'Referencias', count: parsed.references.length },
      { key: 'certifications', label: 'Certificaciones', count: parsed.certifications.length },
    ];

    for (const list of lists) {
      if (!list.count) continue;
      const existing = this.currentCount(list.key);
      items.push({
        key: list.key,
        label: list.label,
        detail: `${list.count} elemento(s) detectados`,
        action: existing ? 'keep' : 'fill',
        reason: existing ? `Ya tienes ${existing} en esta sección` : undefined,
      });
    }

    return items;
  }

  
  apply(parsed: ParsedResume): ImportResult {
    const filled: string[] = [];
    const kept: string[] = [];

    
    const current = this.cv.personalInfo();
    const updates: Partial<PersonalInfo> = {};

    const personalFields: Array<{
      key: keyof PersonalInfo;
      label: string;
      url?: boolean;
    }> = [
      { key: 'firstName', label: 'Nombre' },
      { key: 'lastName', label: 'Apellidos' },
      { key: 'profession', label: 'Profesión' },
      { key: 'email', label: 'Email' },
      { key: 'phone', label: 'Teléfono' },
      { key: 'city', label: 'Ciudad' },
      { key: 'country', label: 'País' },
      { key: 'linkedin', label: 'LinkedIn', url: true },
      { key: 'github', label: 'GitHub', url: true },
      { key: 'portfolio', label: 'Portfolio', url: true },
    ];

    for (const field of personalFields) {
      const raw = readField(parsed.personalInfo, field.key);
      const incoming = field.url ? toSafeUrl(raw) : raw.trim();
      if (!incoming) continue;

      const existing = (current[field.key] ?? '').toString().trim();
      if (existing) {
        kept.push(field.label);
        continue;
      }
      (updates as Record<string, string>)[String(field.key)] = incoming;
      filled.push(field.label);
    }

    if (Object.keys(updates).length > 0) {
      this.cv.setPersonalInfo({ ...current, ...updates });
    }

    
    const summary = parsed.summary.trim();
    if (summary) {
      if (this.cv.summary().trim()) {
        kept.push('Resumen profesional');
      } else {
        this.cv.setSummary(summary);
        filled.push('Resumen profesional');
      }
    }

    
    if (parsed.experiences.length > 0) {
      if (this.cv.experiences().length > 0) {
        kept.push('Experiencias');
      } else {
        for (const item of parsed.experiences) {
          const experience: Experience = {
            id: this.cv.newId(),
            company: item.company ?? '',
            position: item.position ?? '',
            location: item.location ?? '',
            startDate: item.startDate ?? '',
            endDate: item.endDate ?? null,
            isCurrentRole: !!item.isCurrentRole,
            description: item.description ?? '',
          };
          this.cv.addExperience(experience);
        }
        filled.push('Experiencias');
      }
    }

    if (parsed.education.length > 0) {
      if (this.cv.educations().length > 0) {
        kept.push('Educación');
      } else {
        for (const item of parsed.education) {
          const education: Education = {
            id: this.cv.newId(),
            institution: item.institution ?? '',
            degree: item.degree ?? '',
            field: item.field ?? '',
            startDate: item.startDate ?? '',
            endDate: item.endDate ?? null,
            isCurrent: !!item.isCurrent,
            description: item.description ?? '',
            location: item.location ?? '',
          };
          this.cv.addEducation(education);
        }
        filled.push('Educación');
      }
    }

    if (parsed.skills.length > 0) {
      if (this.cv.skills().length > 0) {
        kept.push('Habilidades');
      } else {
        for (const item of parsed.skills) {
          const skill: Skill = {
            id: this.cv.newId(),
            name: item.name ?? '',
            level: item.level ?? 'intermediate',
            category: item.category,
          };
          this.cv.addSkill(skill);
        }
        filled.push('Habilidades');
      }
    }

    if (parsed.languages.length > 0) {
      if (this.cv.languages().length > 0) {
        kept.push('Idiomas');
      } else {
        for (const item of parsed.languages) {
          const language: Language = {
            id: this.cv.newId(),
            name: item.name ?? '',
            level: item.level ?? '',
          };
          this.cv.addLanguage(language);
        }
        filled.push('Idiomas');
      }
    }

    if (parsed.projects.length > 0) {
      if (this.cv.projects().length > 0) {
        kept.push('Proyectos');
      } else {
        for (const item of parsed.projects) {
          const project: Project = {
            id: this.cv.newId(),
            name: item.name ?? '',
            description: item.description ?? '',
            url: item.url ? toSafeUrl(item.url) : '',
            github: item.github ? toSafeUrl(item.github) : '',
            startDate: item.startDate ?? '',
            endDate: item.endDate ?? null,
            technologies: item.technologies ?? [],
          };
          this.cv.addProject(project);
        }
        filled.push('Proyectos');
      }
    }

    if (parsed.references.length > 0) {
      if (this.cv.references().length > 0) {
        kept.push('Referencias');
      } else {
        for (const item of parsed.references) {
          const reference: Reference = {
            id: this.cv.newId(),
            name: item.name ?? '',
            position: item.position ?? '',
            company: item.company ?? '',
            relationship: item.relationship ?? '',
            email: item.email ?? '',
            phone: item.phone ?? '',
          };
          this.cv.addReference(reference);
        }
        filled.push('Referencias');
      }
    }

    if (parsed.certifications.length > 0) {
      if (this.cv.certifications().length > 0) {
        kept.push('Certificaciones');
      } else {
        for (const item of parsed.certifications) {
          const certification: Certification = {
            id: this.cv.newId(),
            name: item.name ?? '',
            issuer: item.issuer ?? '',
            date: item.date ?? '',
            credentialId: item.credentialId ?? '',
            url: item.url ? toSafeUrl(item.url) : '',
          };
          this.cv.addCertification(certification);
        }
        filled.push('Certificaciones');
      }
    }

    return { filled, kept };
  }

  
  private currentCount(section: string): number {
    switch (section) {
      case 'experiences':
        return this.cv.experiences().length;
      case 'education':
        return this.cv.educations().length;
      case 'skills':
        return this.cv.skills().length;
      case 'languages':
        return this.cv.languages().length;
      case 'projects':
        return this.cv.projects().length;
      case 'references':
        return this.cv.references().length;
      case 'certifications':
        return this.cv.certifications().length;
      default:
        return 0;
    }
  }
}






export interface ImportAnalysis {
  fileName: string;
  kind: ResumeFileKind;
  
  text: string;
  
  parsed: ParsedResume;
}


export type ImportAction = 'fill' | 'keep';


export interface ImportPlanItem {
  
  key: string;
  
  label: string;
  
  detail: string;
  action: ImportAction;
  
  reason?: string;
}


export interface ImportResult {
  
  filled: string[];
  
  kept: string[];
}






function readField(info: Partial<PersonalInfo>, key: keyof PersonalInfo): string {
  const value = info[key];
  return typeof value === 'string' ? value : '';
}


export function toSafeUrl(value: string): string {
  const trimmed = (value ?? '').trim();
  if (!trimmed) return '';

  const hasProtocol = /^[a-z][a-z0-9+.-]*:/i.test(trimmed);
  if (hasProtocol) {
    return isSafeHttpUrl(trimmed) ? trimmed : '';
  }

  
  if (!DOMAIN_LIKE.test(trimmed)) return '';
  const withProtocol = `https://${trimmed}`;
  return isSafeHttpUrl(withProtocol) ? withProtocol : '';
}


const DOMAIN_LIKE =
  /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+(\/\S*)?$/i;
