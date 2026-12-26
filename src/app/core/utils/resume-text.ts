import {
  Certification,
  Education,
  Experience,
  Language,
  PersonalInfo,
  Project,
  Reference,
  Skill,
} from '../../shared/model';
import { formatMonth, formatPeriod } from './date-format';


export interface ResumeTextSource {
  personalInfo: PersonalInfo;
  summary: string;
  experiences: Experience[];
  education: Education[];
  skills: Skill[];
  languages: Language[];
  projects: Project[];
  references?: Reference[];
  certifications?: Certification[];
}


export function toPlainText(cv: ResumeTextSource): string {
  const info = cv.personalInfo;
  const blocks: string[] = [];

  
  const name = [info.firstName, info.lastName].filter(Boolean).join(' ').trim();
  const contact = [
    info.email,
    info.phone,
    [info.city, info.country].filter(Boolean).join(', '),
    info.linkedin,
    info.portfolio,
  ]
    .map((v) => (v ?? '').trim())
    .filter(Boolean);

  const header = [name, info.profession?.trim(), contact.join(' | ')]
    .filter(Boolean)
    .join('\n');
  if (header) blocks.push(header);

  
  const summary = (cv.summary ?? '').trim();
  if (summary) blocks.push(`RESUMEN\n${summary}`);

  
  if (cv.experiences.length) {
    const lines = cv.experiences.map((e) => {
      const head = [e.position?.trim(), e.company?.trim()].filter(Boolean).join(' — ');
      const period = formatPeriod(e.startDate, e.endDate, e.isCurrentRole);
      const meta = [e.location?.trim(), period].filter(Boolean).join(' | ');
      const body = (e.description ?? '').trim();
      return [head, meta, body].filter(Boolean).join('\n');
    });
    blocks.push(`EXPERIENCIA\n${lines.join('\n\n')}`);
  }

  
  if (cv.education.length) {
    const lines = cv.education.map((e) => {
      const head = [e.degree?.trim(), e.field?.trim()].filter(Boolean).join(' en ');
      const period = formatPeriod(e.startDate, e.endDate, e.isCurrent);
      const meta = [e.institution?.trim(), period].filter(Boolean).join(' | ');
      const body = (e.description ?? '').trim();
      return [head, meta, body].filter(Boolean).join('\n');
    });
    blocks.push(`EDUCACIÓN\n${lines.join('\n\n')}`);
  }

  
  if (cv.skills.length) {
    const lines = cv.skills.map((s) => {
      const label = s.name?.trim() ?? '';
      const level = typeof s.level === 'number' ? String(s.level) : (s.level ?? '');
      return level ? `${label} (${level})` : label;
    });
    blocks.push(`HABILIDADES\n${lines.join(', ')}`);
  }

  
  if (cv.languages.length) {
    const lines = cv.languages.map((l) => {
      const label = l.name?.trim() ?? '';
      const level = l.level?.trim() ?? '';
      return level ? `${label} (${level})` : label;
    });
    blocks.push(`IDIOMAS\n${lines.join(', ')}`);
  }

  
  if (cv.projects.length) {
    const lines = cv.projects.map((p) => {
      const head = p.name?.trim();
      const period = formatPeriod(p.startDate, p.endDate, false);
      const meta = [period].filter(Boolean).join(' | ');
      const tech = (p.technologies ?? []).filter(Boolean).join(', ');
      const body = [(p.description ?? '').trim(), tech].filter(Boolean).join('\n');
      return [head, meta, body].filter(Boolean).join('\n');
    });
    blocks.push(`PROYECTOS\n${lines.join('\n\n')}`);
  }

  
  if (cv.references?.length) {
    const lines = cv.references.map((r) => {
      const head = [r.name?.trim(), r.position?.trim()].filter(Boolean).join(' — ');
      const meta = [r.company?.trim(), r.relationship?.trim()].filter(Boolean).join(' | ');
      const contact = [r.email?.trim(), r.phone?.trim()].filter(Boolean).join(' | ');
      return [head, meta, contact].filter(Boolean).join('\n');
    });
    blocks.push(`REFERENCIAS\n${lines.join('\n\n')}`);
  }

  
  if (cv.certifications?.length) {
    const lines = cv.certifications.map((c) => {
      const head = c.name?.trim() ?? '';
      const meta = [c.issuer?.trim(), formatMonth(c.date)].filter(Boolean).join(' | ');
      const extra = [c.credentialId?.trim(), c.url?.trim()].filter(Boolean).join(' | ');
      return [head, meta, extra].filter(Boolean).join('\n');
    });
    blocks.push(`CERTIFICACIONES\n${lines.join('\n\n')}`);
  }

  return blocks.join('\n\n');
}
