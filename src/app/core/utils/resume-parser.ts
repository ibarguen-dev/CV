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
  SkillLevel,
} from '../../shared/model';




type SectionKey =
  | 'summary'
  | 'experiences'
  | 'education'
  | 'skills'
  | 'languages'
  | 'projects'
  | 'references'
  | 'certifications';


const SECTION_ALIASES: Record<string, SectionKey> = {
  
  perfil: 'summary',
  'perfil profesional': 'summary',
  resumen: 'summary',
  'resumen profesional': 'summary',
  'acerca de': 'summary',
  'sobre mi': 'summary',
  'quien soy': 'summary',
  objetivo: 'summary',
  objetivos: 'summary',
  proposito: 'summary',
  
  experiencia: 'experiences',
  experiencias: 'experiences',
  'experiencia profesional': 'experiences',
  'experiencia laboral': 'experiences',
  'experiencia laboral y profesional': 'experiences',
  trayectoria: 'experiences',
  'trayectoria profesional': 'experiences',
  empleo: 'experiences',
  empleos: 'experiences',
  'work experience': 'experiences',
  'professional experience': 'experiences',
  experience: 'experiences',
  
  educacion: 'education',
  'educacion superior': 'education',
  formacion: 'education',
  'formacion academica': 'education',
  'educacion y formacion': 'education',
  estudios: 'education',
  education: 'education',
  'academic background': 'education',
  
  habilidades: 'skills',
  'habilidades tecnicas': 'skills',
  'habilidades y competencias': 'skills',
  competencias: 'skills',
  'competencias clave': 'skills',
  conocimientos: 'skills',
  herramientas: 'skills',
  tecnologias: 'skills',
  'tecnologias y herramientas': 'skills',
  skills: 'skills',
  'technical skills': 'skills',
  aptitudes: 'skills',
  
  idiomas: 'languages',
  lenguas: 'languages',
  'idiomas y niveles': 'languages',
  languages: 'languages',
  
  proyectos: 'projects',
  'proyectos destacados': 'projects',
  'proyectos relevantes': 'projects',
  projects: 'projects',
  
  referencias: 'references',
  'referencias laborales': 'references',
  'referencias profesionales': 'references',
  references: 'references',
  
  certificaciones: 'certifications',
  'certificaciones profesionales': 'certifications',
  'certificaciones y cursos': 'certifications',
  'cursos y certificaciones': 'certifications',
  certifications: 'certifications',
};


const POSITION_WORDS = [
  'desarrollador',
  'developer',
  'programador',
  'programmer',
  'ingenier',
  'engineer',
  'arquitect',
  'architect',
  'disen',
  'analista',
  'analyst',
  'gerente',
  'manager',
  'director',
  'lider',
  'lead',
  'jefe',
  'chief',
  'head of',
  'coordinador',
  'supervisor',
  'profesor',
  'docente',
  'administrador',
  'contable',
  'contabilidad',
  'abogado',
  'medico',
  'enfermer',
  'odontolog',
  'psicolog',
  'traductor',
  'periodista',
  'marketing',
  'comercial',
  'ventas',
  'recursos humanos',
  'catedr',
  'investigador',
  'producto',
  'datos',
  'sci',
  'operario',
  'auxiliar',
  'asistente',
  'representante',
  'consultor',
  'editor',
  'redactor',
  'cocinero',
  'enfermeria',
];


const COMPANY_WORDS = [
  's.a',
  's.l',
  'sas',
  'ltda',
  'inc',
  'corp',
  'llc',
  'gmbh',
  'sl',
  'co',
  'company',
  'grupo',
];


const INSTITUTION_WORDS = [
  'universidad',
  'university',
  'instituto',
  'institute',
  'escuela',
  'school',
  'colegio',
  'college',
  'tecnolog',
  'centro de estudios',
  'academia',
  'fp ',
];


const LEVEL_WORDS: Array<[RegExp, SkillLevel]> = [
  [/\bexperto\b|\bexpert\b|\badvanced\+\b|\bmaestro\b/i, 'expert'],
  [/\bavanzado\b|\badvanced\b/i, 'advanced'],
  [/\bintermedio\b|\bintermediate\b|\bmedio\b/i, 'intermediate'],
  [/\bprincipiante\b|\bbasico\b|\bbasic\b|\bbeginner\b|\belemental\b/i, 'beginner'],
];


export function parseResumeText(text: string): ParsedResume {
  const clean = normalizeText(text);
  const lines = toLines(clean);
  const { header, sections } = splitSections(lines);

  const personalInfo = parsePersonalInfo(header, clean);

  return {
    personalInfo,
    summary: sections.summary.join('\n').trim(),
    experiences: parseExperiences(sections.experiences),
    education: parseEducation(sections.education),
    skills: parseSkills(sections.skills),
    languages: parseLanguages(sections.languages),
    projects: parseProjects(sections.projects),
    references: parseReferences(sections.references),
    certifications: parseCertifications(sections.certifications),
  };
}






function normalizeText(text: string): string {
  return text
    .replace(/\r\n?/g, '\n')
    .replace(/ /g, ' ')
    
    
    .replace(/[\u00AD\u200B-\u200D\uFEFF]/g, '')
    .replace(/[–—]/g, '-')
    .replace(/\t/g, ' ')
    .split('\n')
    .map((line) => line.replace(/[ ]{2,}/g, ' ').trim())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n');
}


function toLines(text: string): string[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}


function normalizeKey(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9ñ]+/g, ' ')
    .trim();
}


function headingKey(line: string): SectionKey | null {
  
  if (line.length > 45) return null;
  if (/[@]/.test(line)) return null;
  if (/https?:\/\//i.test(line)) return null;

  const key = normalizeKey(line).replace(/^\d+\s*/, '');
  return SECTION_ALIASES[key] ?? null;
}


const MAX_HEADER_LINES = 12;


function splitSections(lines: string[]): {
  header: string[];
  sections: Record<SectionKey, string[]>;
} {
  const sections: Record<SectionKey, string[]> = {
    summary: [],
    experiences: [],
    education: [],
    skills: [],
    languages: [],
    projects: [],
    references: [],
    certifications: [],
  };
  const header: string[] = [];

  let current: SectionKey | null = null;
  for (const line of lines) {
    const key = headingKey(line);
    if (key) {
      current = key;
      continue;
    }
    if (current) {
      sections[current].push(line);
    } else if (header.length < MAX_HEADER_LINES) {
      header.push(line);
    }
  }

  return { header, sections };
}






function parsePersonalInfo(header: string[], fullText: string): Partial<PersonalInfo> {
  const info: Partial<PersonalInfo> = {};
  const lines = header;

  const email = fullText.match(/[\w.+-]+@[\w-]+\.[\w.-]{2,}/)?.[0];
  if (email) info.email = email;

  const linkedin = fullText.match(
    /(?:https?:\/\/)?(?:www\.)?linkedin\.com\/(?:in\/)?[\w\-_%/]+/i,
  )?.[0];
  if (linkedin) info.linkedin = linkedin;

  const github = fullText.match(/(?:https?:\/\/)?(?:www\.)?github\.com\/[\w\-_%/]+/i)?.[0];
  if (github) info.github = github;

  const phone = findPhone(fullText);
  if (phone) info.phone = phone;

  
  const nameIndex = lines.findIndex(looksLikeName);
  if (nameIndex >= 0) {
    const name = lines[nameIndex];
    const parts = name.split(/\s+/);
    info.firstName = titleCase(parts[0] ?? '');
    info.lastName = titleCase(parts.slice(1).join(' '));
  }

  
  const after = nameIndex >= 0 ? lines.slice(nameIndex + 1) : lines;
  const profession = after.find(
    (line) => !isContactLine(line) && !looksLikeName(line) && looksLikeProfession(line),
  );
  if (profession) info.profession = profession;

  
  const location = lines.find(looksLikeLocation);
  if (location) {
    const [city, country] = location.split(/\s*[,;-]\s*/);
    if (city) info.city = city.trim();
    if (country) info.country = country.trim();
  }

  
  
  const headerUrls = lines.join(' ').match(/https?:\/\/[^\s<>")]+/g) ?? [];
  const portfolio =
    headerUrls.find((url) => !/linkedin\.com|github\.com/i.test(url)) ??
    fullText
      .split('\n')
      .filter((line) => /portfolio|portafolio|\bweb\b|sitio\b/i.test(line))
      .join(' ')
      .match(/https?:\/\/[^\s<>")]+/g)?.[0] ??
    '';
  if (portfolio) info.portfolio = portfolio;

  return info;
}


const NAME_PARTICLES = new Set([
  'de',
  'del',
  'la',
  'las',
  'los',
  'y',
  'e',
  'da',
  'do',
  'dos',
  'van',
  'von',
  'of',
  'bin',
  'ibn',
]);


function titleCase(value: string): string {
  const words = value.toLocaleLowerCase('es').split(/(\s+)/);
  let first = true;

  return words
    .map((word) => {
      if (!word.trim()) return word;
      const key = word.replace(/^[^\p{L}]+/u, '').replace(/[^\p{L}]+$/u, '');
      if (!first && NAME_PARTICLES.has(key)) {
        first = false;
        return word;
      }
      first = false;
      return word.replace(/\p{L}/u, (letter) => letter.toLocaleUpperCase('es'));
    })
    .join('');
}


function looksLikeName(line: string): boolean {
  if (line.length < 3 || line.length > 40) return false;
  if (/[@\d]/.test(line)) return false;
  if (/\.(com|org|net|dev|es|co)\b/i.test(line)) return false;

  const words = line.split(/\s+/);
  if (words.length < 2 || words.length > 4) return false;

  
  
  if (hasPositionWord(normalizeKey(line))) return false;

  return words.every((word) => /^[A-ZÁÉÍÓÚÑ][\p{L}'’-]*\.?$/u.test(word));
}


function looksLikeProfession(line: string): boolean {
  if (line.length > 60) return false;
  const words = line.split(/\s+/);
  if (words.length > 7) return false;
  return hasPositionWord(normalizeKey(line));
}


function isContactLine(line: string): boolean {
  if (/[@]/.test(line)) return true;
  if (/https?:\/\//i.test(line)) return true;
  if (/\d{3}/.test(line)) return true;
  return false;
}


function looksLikePlace(line: string): boolean {
  if (!line || line.length > 40) return false;
  if (/[@\d]/.test(line)) return false;

  const words = line.split(/\s+/).filter(Boolean);
  if (!words.length || words.length > 4) return false;

  return words.every((word) => /^[A-ZÁÉÍÓÚÑ][\p{L}'’-]*\.?$/u.test(word));
}


function findLocation(lines: string[], titleLine: string): string {
  const direct = lines.find((line) => line !== titleLine && looksLikeLocation(line));
  if (direct) return direct;

  for (const line of lines) {
    if (!hasDate(line)) continue;
    const rest = stripDates(line)
      .split(/\s*\|\s*/)
      .map((part) => part.trim())
      .filter(Boolean)[0];
    if (rest && looksLikePlace(rest)) return rest;
  }

  return '';
}


function looksLikeLocation(line: string): boolean {
  if (line.length > 60) return false;
  const parts = line.split(/\s*,\s*/);
  if (parts.length !== 2) return false;
  const [city, country] = parts;
  const isWord = (value: string): boolean =>
    value.length > 1 && value.length < 40 && /^[A-ZÁÉÍÓÚÑ]/.test(value.trim());
  return isWord(city) && isWord(country);
}


function findPhone(text: string): string | null {
  const candidates =
    text.match(/(?:\+\d{1,3}[\s.-]?)?(?:\(\d{2,4}\)[\s.-]?)?\d{2,4}[\s.-]\d{3,4}[\s.-]?\d{3,4}/g) ??
    [];
  for (const candidate of candidates) {
    const digits = candidate.replace(/\D/g, '');
    if (digits.length >= 9 && digits.length <= 15) return candidate.trim();
  }
  return null;
}






const DATE_TOKEN =
  /\d{4}\s*[-/.]\s*\d{1,2}|\d{1,2}\s*[-/.]\s*\d{4}|[a-z]{3,10}\.?\s+(?:de\s+)?\d{4}|\b\d{4}\b|actualidad|presente|hoy|actual/gi;


const CREDENTIAL_ID = /\b[A-Z]{2,}[-\s]?\d{2,}[A-Z0-9-]*\b/;


const DATE_RANGE =
  /(\d{4}(?:\s*[-/.]\s*\d{1,2})?|\d{1,2}\s*[-/.]\s*\d{4}|[a-z]{3,10}\.?\s+(?:de\s+)?\d{4})\s*(?:-|a|al|hasta)\s*(actualidad|presente|hoy|actual|\d{4}(?:\s*[-/.]\s*\d{1,2})?|\d{1,2}\s*[-/.]\s*\d{4}|[a-z]{3,10}\.?\s+(?:de\s+)?\d{4})/i;


const MONTH_MAP: Record<string, number> = {
  enero: 1,
  ene: 1,
  jan: 1,
  january: 1,
  febrero: 2,
  feb: 2,
  february: 2,
  marzo: 3,
  mar: 3,
  march: 3,
  abril: 4,
  abr: 4,
  april: 4,
  mayo: 5,
  may: 5,
  junio: 6,
  jun: 6,
  june: 6,
  julio: 7,
  jul: 7,
  july: 7,
  agosto: 8,
  ago: 8,
  aug: 8,
  august: 8,
  septiembre: 9,
  setiembre: 9,
  sep: 9,
  sept: 9,
  september: 9,
  octubre: 10,
  oct: 10,
  october: 10,
  noviembre: 11,
  nov: 11,
  november: 11,
  diciembre: 12,
  dic: 12,
  dec: 12,
  december: 12,
};


export function parseDateToYm(raw: string): string | null {
  if (!raw) return null;
  const text = raw.trim().toLowerCase();

  
  let match = text.match(/(\d{4})\s*[-/.]\s*(\d{1,2})/);
  if (match) {
    const month = clampMonth(parseInt(match[2], 10));
    if (month) return `${match[1]}-${pad(month)}`;
  }

  
  match = text.match(/(\d{1,2})\s*[-/.]\s*(\d{4})/);
  if (match) {
    const month = clampMonth(parseInt(match[1], 10));
    if (month) return `${match[2]}-${pad(month)}`;
  }

  
  match = text.match(/([a-z]{3,10})\.?\s+(?:de\s+)?(\d{4})/);
  if (match) {
    const month = monthIndex(match[1]);
    if (month) return `${match[2]}-${pad(month)}`;
  }

  
  match = text.match(/\b(\d{4})\b/);
  if (match) {
    const year = parseInt(match[1], 10);
    if (year < 1950 || year > 2100) return null;
    return `${match[1]}-01`;
  }

  return null;
}

interface DateRange {
  start: string;
  end: string | null;
  isCurrent: boolean;
}


function findDateRange(text: string): DateRange | null {
  const match = text.match(DATE_RANGE);
  if (match) {
    const start = parseDateToYm(match[1]) ?? '';
    const endRaw = match[2].toLowerCase();
    const isCurrent = /actualidad|presente|hoy|actual/.test(endRaw);
    return { start, end: isCurrent ? null : (parseDateToYm(endRaw) ?? null), isCurrent };
  }

  const single = text.match(DATE_TOKEN);
  if (single) {
    const start = parseDateToYm(single[0]);
    if (start) {
      return { start, end: null, isCurrent: /actualidad|presente|hoy|actual/i.test(single[0]) };
    }
  }

  return null;
}


function hasDate(line: string): boolean {
  if (CREDENTIAL_ID.test(line)) return false;
  return findDateRange(line) !== null;
}


function stripDates(line: string): string {
  return line
    .replace(DATE_RANGE, ' ')
    .replace(DATE_TOKEN, ' ')
    .replace(/\s*[-|·•·]\s*$/, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function clampMonth(month: number): number | null {
  if (!Number.isFinite(month) || month < 1 || month > 12) return null;
  return month;
}

function monthIndex(name: string): number | null {
  const clean = name.replace(/\.$/, '').toLowerCase();
  return MONTH_MAP[clean] ?? null;
}

function pad(value: number): string {
  return value < 10 ? `0${value}` : String(value);
}






function splitEntries(lines: string[]): string[] {
  const entries: string[] = [];
  let current: string[] = [];
  let seenDate = false;

  for (const line of lines) {
    const dated = hasDate(line);

    if (dated && seenDate && current.length > 1) {
      
      const title = current.pop() as string;
      entries.push(current.join('\n'));
      current = [title];
      seenDate = false;
    }

    current.push(line);
    if (dated) seenDate = true;
  }

  if (current.length) entries.push(current.join('\n'));

  return entries;
}


function splitReferences(lines: string[]): string[] {
  const entries: string[] = [];
  let current: string[] = [];

  for (const line of lines) {
    if (current.length && isReferenceStart(line)) {
      entries.push(current.join('\n'));
      current = [];
    }
    current.push(line);
  }
  if (current.length) entries.push(current.join('\n'));

  return entries;
}


function isReferenceStart(line: string): boolean {
  if (NAME_START.test(line)) return true;
  return looksLikeName(line);
}


const NAME_START =
  /^[A-ZÁÉÍÓÚÑ][\p{L}'’-]+(?:\s+[A-ZÁÉÍÓÚÑ][\p{L}'’-]+){1,3}\s*[-–—|,]/u;


function splitTitleCompany(line: string): { position: string; company: string } {
  const parts = line
    .split(/\s*\|\s*|\s+[·•]\s+|\s+[-–—]\s+|\s+@\s+/)
    .map((part) => part.trim())
    .filter(Boolean);

  if (parts.length === 1) {
    const only = parts[0] ?? '';
    
    if (only.includes(',')) {
      const halves = only.split(/\s*,\s*/).map((part) => part.trim());
      if (halves.length === 2) {
        if (looksLikePosition(halves[0])) {
          return { position: halves[0], company: halves[1] };
        }
        if (looksLikePosition(halves[1])) {
          return { position: halves[1], company: halves[0] };
        }
      }
    }
    if (looksLikeCompany(only)) return { position: '', company: only };
    return { position: only, company: '' };
  }

  const [first, second] = parts;
  const firstIsPosition = looksLikePosition(first);
  const secondIsPosition = looksLikePosition(second);

  if (firstIsPosition && !secondIsPosition) return { position: first, company: second };
  if (!firstIsPosition && secondIsPosition) return { position: second, company: first };
  return { position: first, company: second };
}


function looksLikePosition(line: string): boolean {
  return hasPositionWord(normalizeKey(line));
}


function hasPositionWord(lower: string): boolean {
  return POSITION_WORDS.some((word) => lower.includes(word) || lower.includes(`${word}a`));
}


function looksLikeCompany(line: string): boolean {
  const lower = normalizeKey(line);
  return COMPANY_WORDS.some((word) => lower.includes(word));
}


function parseExperiences(lines: string[]): Omit<Experience, 'id'>[] {
  const out: Omit<Experience, 'id'>[] = [];

  for (const entry of splitEntries(lines)) {
    const entryLines = entry.split('\n').map((l) => l.trim()).filter(Boolean);
    if (!entryLines.length) continue;

    const range = findDateRange(entry);
    const titleLine = entryLines.find((line) => !hasDate(line)) ?? entryLines[0];
    const { position, company } = splitTitleCompany(stripDates(titleLine));

    const location = findLocation(entryLines, titleLine);

    const description = entryLines
      .filter(
        (line) =>
          line !== titleLine &&
          line !== location &&
          !hasDate(line) &&
          !isContactLine(line),
      )
      .join(' ')
      .trim();

    if (!position && !company) continue;

    out.push({
      company,
      position,
      location,
      startDate: range?.start ?? '',
      endDate: range?.end ?? null,
      isCurrentRole: range?.isCurrent ?? false,
      description,
    });
  }

  return out;
}






function parseEducation(lines: string[]): Omit<Education, 'id'>[] {
  const out: Omit<Education, 'id'>[] = [];

  for (const entry of splitEntries(lines)) {
    const entryLines = entry.split('\n').map((l) => l.trim()).filter(Boolean);
    if (!entryLines.length) continue;

    const range = findDateRange(entry);
    const titleLine = entryLines.find((line) => !hasDate(line)) ?? entryLines[0];
    const clean = stripDates(titleLine);

    
    const parts = clean
      .split(/\s*\|\s*|\s+[·•]\s+|\s+[-–—]\s+/)
      .map((part) => part.trim())
      .filter(Boolean);

    const institution = parts.find(looksLikeInstitution) ?? '';
    const degreePart = parts.filter((part) => part !== institution).join(', ');

    const [degree, field] = splitDegree(degreePart);

    const description = entryLines
      .filter((line) => line !== titleLine && !hasDate(line) && line !== institution)
      .join(' ')
      .trim();

    if (!degree && !institution) continue;

    out.push({
      institution,
      degree,
      field,
      startDate: range?.start ?? '',
      endDate: range?.end ?? null,
      isCurrent: range?.isCurrent ?? false,
      description,
      location: findLocation(entryLines, titleLine),
    });
  }

  return out;
}


function looksLikeInstitution(line: string): boolean {
  const lower = normalizeKey(line);
  return INSTITUTION_WORDS.some((word) => lower.includes(word.trim()));
}


function splitDegree(text: string): [string, string] {
  const clean = text.trim();
  if (!clean) return ['', ''];

  const byPreposition = clean.split(/\s+en\s+/i);
  if (byPreposition.length === 2 && byPreposition[0].length > 2) {
    return [byPreposition[0].trim(), byPreposition[1].trim()];
  }

  const byComma = clean.split(/\s*,\s*/);
  if (byComma.length === 2) {
    return [byComma[0].trim(), byComma[1].trim()];
  }

  return [clean, ''];
}






function parseSkills(lines: string[]): Omit<Skill, 'id'>[] {
  const out: Omit<Skill, 'id'>[] = [];
  const seen = new Set<string>();

  for (const line of lines) {
    let category = '';
    let body = line;

    
    const colon = line.match(/^([^:]{2,30}):\s*(.+)$/);
    if (colon) {
      category = colon[1].trim();
      body = colon[2];
    }

    for (const raw of body.split(/[,;|·•]/)) {
      const item = raw.trim();
      if (!item || item.length > 40) continue;

      const { name, level } = splitSkillLevel(item);
      if (!name) continue;

      const key = name.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);

      out.push({ name, level, category: category || undefined });
    }
  }

  return out;
}


function splitSkillLevel(item: string): { name: string; level: SkillLevel } {
  for (const [pattern, level] of LEVEL_WORDS) {
    if (pattern.test(item)) {
      const name = item
        .replace(pattern, '')
        .replace(/[()\[\]:-]/g, ' ')
        .replace(/\s{2,}/g, ' ')
        .trim();
      return { name, level };
    }
  }
  return { name: item.replace(/\s{2,}/g, ' ').trim(), level: 'intermediate' };
}






function parseLanguages(lines: string[]): Omit<Language, 'id'>[] {
  const out: Omit<Language, 'id'>[] = [];
  const seen = new Set<string>();

  for (const line of lines) {
    for (const raw of line.split(/[,;|·•]/)) {
      const item = raw.trim();
      if (!item || item.length > 40) continue;

      const parts = item.split(/\s*[-–—]\s*|\s*:\s*|\s+en\s+/).filter(Boolean);
      const name = (parts[0] ?? '').trim();
      const level = (parts[1] ?? '').trim();
      if (!name) continue;

      const key = name.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);

      out.push({ name, level });
    }
  }

  return out;
}






function parseProjects(lines: string[]): Omit<Project, 'id'>[] {
  const out: Omit<Project, 'id'>[] = [];

  for (const entry of splitEntries(lines)) {
    const entryLines = entry.split('\n').map((l) => l.trim()).filter(Boolean);
    if (!entryLines.length) continue;

    const range = findDateRange(entry);
    const titleLine = entryLines.find((line) => !hasDate(line)) ?? entryLines[0];
    const name = stripDates(titleLine).split(/\s*\|\s*/)[0]?.trim() ?? '';

    const url = entry.match(/https?:\/\/[^\s<>")]+/)?.[0] ?? '';
    const github = entry.match(/github\.com\/[\w\-_/]+/i)?.[0] ?? '';

    
    const stackLine = entryLines.find((line) =>
      /^(stack|tecnolog\w+|tools?|herramientas)\s*:/i.test(line),
    );
    const technologies = (stackLine ?? '')
      .replace(/^[^:]+:\s*/i, '')
      .split(/[,;|·•]/)
      .map((t) => t.trim())
      .filter((t) => t.length > 1 && t.length < 30 && /^[A-Za-z0-9#+.\- ]+$/.test(t));

    const description = entryLines
      .filter(
        (line) =>
          line !== titleLine &&
          line !== stackLine &&
          !hasDate(line) &&
          !/https?:\/\//i.test(line) &&
          !isContactLine(line),
      )
      .join(' ')
      .trim();

    if (!name) continue;

    out.push({
      name,
      description,
      url,
      github,
      startDate: range?.start ?? '',
      endDate: range?.end ?? null,
      technologies,
    });
  }

  return out;
}






function parseReferences(lines: string[]): Omit<Reference, 'id'>[] {
  const out: Omit<Reference, 'id'>[] = [];

  for (const entry of splitReferences(lines)) {
    const entryLines = entry.split('\n').map((l) => l.trim()).filter(Boolean);
    if (!entryLines.length) continue;

    const email = entry.match(/[\w.+-]+@[\w-]+\.[\w.-]{2,}/)?.[0] ?? '';
    const phone = findPhone(entry) ?? '';

    const titleLine = entryLines.find((line) => !isContactLine(line)) ?? entryLines[0];
    const clean = stripDates(titleLine);
    const parts = clean
      .split(/\s*\|\s*|\s+[·•]\s+|\s+[-–—]\s+/)
      .map((part) => part.trim())
      .filter(Boolean);

    const name = parts[0] ?? '';
    const rest = parts.slice(1).join(' ');
    const { position, company } = splitTitleCompany(rest);

    const relationship = entryLines
      .filter((line) => line !== titleLine && !isContactLine(line))
      .join(' ')
      .trim();

    if (!name) continue;

    out.push({ name, position, company, relationship, email, phone });
  }

  return out;
}






function parseCertifications(lines: string[]): Omit<Certification, 'id'>[] {
  const out: Omit<Certification, 'id'>[] = [];

  for (const entry of splitEntries(lines)) {
    const entryLines = entry.split('\n').map((l) => l.trim()).filter(Boolean);
    if (!entryLines.length) continue;

    const range = findDateRange(entry);
    const titleLine = entryLines.find((line) => !hasDate(line)) ?? entryLines[0];
    const clean = stripDates(titleLine);

    const parts = clean
      .split(/\s*\|\s*|\s+[·•]\s+|\s+[-–—]\s+/)
      .map((part) => part.trim())
      .filter(Boolean);

    const name = parts[0] ?? '';
    const issuer = parts[1] ?? '';

    const url = entry.match(/https?:\/\/[^\s<>")]+/)?.[0] ?? '';
    const credentialId =
      entry.match(/\b[A-Z0-9][A-Z0-9-]{5,}\b/)?.[0] ?? '';

    if (!name) continue;

    out.push({
      name,
      issuer,
      date: range?.start ?? '',
      credentialId,
      url,
    });
  }

  return out;
}
