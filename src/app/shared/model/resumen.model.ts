import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

export interface PersonalInfo {
  id?: string;
  firstName: string;
  lastName: string;
  profession: string;
  email: string;
  phone: string;
  city: string;
  country: string;
  address?: string;
  linkedin?: string;
  portfolio?: string;
  github?: string;
  profileImage?: string;
  summary?: string;
}

export interface Experience {
  id: string;
  company: string;
  position: string;
  location: string;
  
  startDate: string;
  endDate: string | null;
  isCurrentRole: boolean;
  description: string;
}

export interface Education {
  id: string;
  institution: string;
  degree: string;
  field: string;
  
  startDate: string;
  endDate: string | null;
  isCurrent: boolean;
  description?: string;
  location?: string;
}


export type SkillLevel =
  | 'beginner'
  | 'intermediate'
  | 'advanced'
  | 'expert';

export interface Skill {
  id: string;
  name: string;
  level: SkillLevel | number;
  category?: string;
}

export interface Language {
  id: string;
  name: string;
  
  level?: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  url?: string;
  github?: string;
  
  startDate: string;
  endDate: string | null;
  technologies: string[];
}


export interface Reference {
  id: string;
  
  name: string;
  
  position: string;
  
  company: string;
  
  relationship: string;
  email: string;
  phone: string;
}


export interface Certification {
  id: string;
  
  name: string;
  
  issuer: string;
  
  date: string;
  
  credentialId: string;
  
  url: string;
}


export interface ParsedResume {
  
  personalInfo: Partial<PersonalInfo>;
  
  summary: string;
  experiences: Omit<Experience, 'id'>[];
  education: Omit<Education, 'id'>[];
  skills: Omit<Skill, 'id'>[];
  languages: Omit<Language, 'id'>[];
  projects: Omit<Project, 'id'>[];
  references: Omit<Reference, 'id'>[];
  certifications: Omit<Certification, 'id'>[];
}


export interface StoredCv {
  version: number;
  
  savedAt: number;
  templateId: CvTemplate;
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

export type CvTemplate =
  | 'classic'
  | 'modern'
  | 'minimal'
  | 'professional'
  | 'geometric'
  | 'golden'
  | 'forest'
  | 'nordic'
  | 'editorial'
  | 'burgundy'
  | 'ocean'
  | 'azure'
  | 'midnight'
  | 'tropical'
  | 'corporate';

export interface CvTemplateMeta {
  id: CvTemplate;
  label: string;
  description: string;
  thumbnail: SafeHtml;
  
  tags: readonly string[];
}

const THUMB_CLASSIC = `
<svg viewBox="0 0 140 180" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">
  <rect width="140" height="180" fill="#ffffff"/>
  <rect x="40" y="14" width="60" height="6" rx="1" fill="#0f172a"/>
  <line x1="14" y1="28" x2="126" y2="28" stroke="#94a3b8" stroke-width="1"/>
  <rect x="14" y="38" width="32" height="3" rx="0.5" fill="#475569"/>
  <line x1="14" y1="44" x2="126" y2="44" stroke="#cbd5e1" stroke-width="0.5"/>
  <rect x="14" y="50" width="112" height="2" fill="#cbd5e1"/>
  <rect x="14" y="55" width="100" height="2" fill="#cbd5e1"/>
  <rect x="14" y="60" width="108" height="2" fill="#cbd5e1"/>
  <rect x="14" y="72" width="48" height="3" rx="0.5" fill="#475569"/>
  <line x1="14" y1="78" x2="126" y2="78" stroke="#cbd5e1" stroke-width="0.5"/>
  <rect x="14" y="84" width="112" height="2" fill="#cbd5e1"/>
  <rect x="14" y="89" width="90" height="2" fill="#cbd5e1"/>
  <rect x="14" y="100" width="36" height="3" rx="0.5" fill="#475569"/>
  <line x1="14" y1="106" x2="126" y2="106" stroke="#cbd5e1" stroke-width="0.5"/>
  <rect x="14" y="112" width="112" height="2" fill="#cbd5e1"/>
  <rect x="14" y="117" width="80" height="2" fill="#cbd5e1"/>
  <rect x="14" y="130" width="28" height="3" rx="0.5" fill="#475569"/>
  <line x1="14" y1="136" x2="126" y2="136" stroke="#cbd5e1" stroke-width="0.5"/>
  <rect x="14" y="142" width="112" height="2" fill="#cbd5e1"/>
  <rect x="14" y="147" width="95" height="2" fill="#cbd5e1"/>
  <rect x="14" y="152" width="105" height="2" fill="#cbd5e1"/>
</svg>`.trim();

const THUMB_MODERN = `
<svg viewBox="0 0 140 180" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">
  <rect x="0" y="0" width="48" height="180" fill="#0f172a"/>
  <circle cx="24" cy="22" r="11" fill="#6366f1"/>
  <text x="24" y="26" text-anchor="middle" fill="#ffffff" font-size="9" font-weight="bold" font-family="sans-serif">CV</text>
  <rect x="8" y="42" width="32" height="2" fill="#475569"/>
  <rect x="8" y="48" width="24" height="2" fill="#475569"/>
  <rect x="8" y="58" width="32" height="2" fill="#475569"/>
  <rect x="8" y="64" width="28" height="2" fill="#475569"/>
  <rect x="8" y="70" width="20" height="2" fill="#475569"/>
  <rect x="8" y="84" width="32" height="2" fill="#475569"/>
  <rect x="8" y="90" width="32" height="2" fill="#475569"/>
  <rect x="8" y="96" width="24" height="2" fill="#475569"/>
  <rect x="8" y="110" width="32" height="2" fill="#475569"/>
  <rect x="8" y="116" width="20" height="2" fill="#475569"/>
  <rect x="8" y="122" width="28" height="2" fill="#475569"/>
  <rect x="56" y="14" width="76" height="6" rx="1" fill="#0f172a"/>
  <rect x="56" y="26" width="44" height="3" rx="0.5" fill="#6366f1"/>
  <rect x="56" y="40" width="76" height="2" fill="#cbd5e1"/>
  <rect x="56" y="46" width="68" height="2" fill="#cbd5e1"/>
  <rect x="56" y="52" width="72" height="2" fill="#cbd5e1"/>
  <rect x="56" y="66" width="20" height="3" rx="0.5" fill="#0f172a"/>
  <rect x="56" y="74" width="76" height="2" fill="#cbd5e1"/>
  <rect x="56" y="80" width="64" height="2" fill="#cbd5e1"/>
  <rect x="56" y="86" width="76" height="2" fill="#cbd5e1"/>
  <rect x="56" y="100" width="20" height="3" rx="0.5" fill="#0f172a"/>
  <rect x="56" y="108" width="76" height="2" fill="#cbd5e1"/>
  <rect x="56" y="114" width="56" height="2" fill="#cbd5e1"/>
</svg>`.trim();

const THUMB_MINIMAL = `
<svg viewBox="0 0 140 180" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">
  <rect width="140" height="180" fill="#ffffff"/>
  <rect x="20" y="18" width="60" height="6" rx="0.5" fill="#94a3b8"/>
  <rect x="20" y="30" width="40" height="3" fill="#cbd5e1"/>
  <rect x="20" y="48" width="100" height="2" fill="#e2e8f0"/>
  <rect x="20" y="54" width="80" height="2" fill="#e2e8f0"/>
  <rect x="20" y="78" width="20" height="2" fill="#cbd5e1"/>
  <rect x="20" y="92" width="80" height="3" fill="#94a3b8"/>
  <rect x="20" y="100" width="100" height="2" fill="#e2e8f0"/>
  <rect x="20" y="106" width="76" height="2" fill="#e2e8f0"/>
  <rect x="20" y="120" width="68" height="3" fill="#94a3b8"/>
  <rect x="20" y="128" width="100" height="2" fill="#e2e8f0"/>
  <rect x="20" y="134" width="60" height="2" fill="#e2e8f0"/>
  <rect x="20" y="152" width="20" height="2" fill="#cbd5e1"/>
  <rect x="20" y="164" width="100" height="2" fill="#e2e8f0"/>
</svg>`.trim();

const THUMB_PROFESSIONAL = `
<svg viewBox="0 0 140 180" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">
  <rect x="0" y="0" width="48" height="180" fill="#e2e8f0"/>
  <circle cx="24" cy="22" r="11" fill="#cbd5e1" stroke="#ffffff" stroke-width="2"/>
  <rect x="8" y="42" width="32" height="2" fill="#64748b"/>
  <rect x="8" y="48" width="24" height="2" fill="#94a3b8"/>
  <rect x="8" y="54" width="20" height="2" fill="#94a3b8"/>
  <rect x="8" y="66" width="32" height="2" fill="#64748b"/>
  <rect x="8" y="72" width="28" height="2" fill="#94a3b8"/>
  <rect x="8" y="78" width="24" height="2" fill="#94a3b8"/>
  <rect x="8" y="84" width="32" height="2" fill="#94a3b8"/>
  <rect x="8" y="90" width="20" height="2" fill="#94a3b8"/>
  <rect x="8" y="102" width="32" height="2" fill="#64748b"/>
  <rect x="8" y="108" width="28" height="2" fill="#94a3b8"/>
  <rect x="8" y="114" width="20" height="2" fill="#94a3b8"/>
  <rect x="48" y="0" width="92" height="34" fill="#1e293b"/>
  <rect x="56" y="12" width="64" height="6" fill="#ffffff"/>
  <rect x="56" y="22" width="44" height="3" fill="#cbd5e1"/>
  <rect x="56" y="44" width="32" height="3" fill="#0f172a"/>
  <line x1="56" y1="50" x2="132" y2="50" stroke="#cbd5e1" stroke-width="0.5"/>
  <rect x="56" y="56" width="76" height="2" fill="#cbd5e1"/>
  <rect x="56" y="62" width="60" height="2" fill="#cbd5e1"/>
  <rect x="56" y="76" width="40" height="3" fill="#0f172a"/>
  <line x1="56" y1="82" x2="132" y2="82" stroke="#cbd5e1" stroke-width="0.5"/>
  <line x1="62" y1="92" x2="62" y2="148" stroke="#94a3b8" stroke-width="0.5"/>
  <circle cx="62" cy="98" r="2" fill="#1e293b"/>
  <rect x="70" y="96" width="60" height="3" fill="#475569"/>
  <rect x="70" y="102" width="40" height="2" fill="#94a3b8"/>
  <rect x="70" y="108" width="62" height="2" fill="#cbd5e1"/>
  <circle cx="62" cy="124" r="2" fill="#1e293b"/>
  <rect x="70" y="122" width="48" height="3" fill="#475569"/>
  <rect x="70" y="128" width="36" height="2" fill="#94a3b8"/>
  <rect x="70" y="134" width="62" height="2" fill="#cbd5e1"/>
</svg>`.trim();

const THUMB_GEOMETRIC = `
<svg viewBox="0 0 140 180" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">
  <rect width="140" height="180" fill="#1e293b"/>
  <circle cx="24" cy="22" r="11" fill="#e2e8f0"/>
  <text x="24" y="26" text-anchor="middle" fill="#0f172a" font-size="9" font-weight="bold" font-family="sans-serif">CV</text>
  <rect x="56" y="12" width="78" height="8" fill="#ffffff"/>
  <rect x="56" y="24" width="50" height="3" fill="#94a3b8"/>
  <rect x="8" y="40" width="40" height="6" rx="3" fill="#2563eb"/>
  <rect x="8" y="50" width="36" height="2" fill="#475569"/>
  <rect x="8" y="56" width="32" height="2" fill="#475569"/>
  <rect x="8" y="62" width="36" height="2" fill="#475569"/>
  <rect x="8" y="76" width="48" height="6" rx="3" fill="#2563eb"/>
  <rect x="8" y="86" width="20" height="2" fill="#475569"/>
  <rect x="8" y="92" width="32" height="2" fill="#475569"/>
  <rect x="8" y="98" width="28" height="2" fill="#475569"/>
  <rect x="8" y="112" width="36" height="6" rx="3" fill="#2563eb"/>
  <rect x="8" y="122" width="28" height="2" fill="#475569"/>
  <rect x="8" y="128" width="20" height="2" fill="#475569"/>
  <rect x="56" y="40" width="48" height="6" rx="3" fill="#f97316"/>
  <rect x="56" y="50" width="78" height="2" fill="#475569"/>
  <rect x="56" y="56" width="62" height="2" fill="#475569"/>
  <rect x="56" y="68" width="78" height="2" fill="#475569"/>
  <rect x="56" y="78" width="56" height="2" fill="#475569"/>
  <rect x="56" y="92" width="48" height="6" rx="3" fill="#f97316"/>
  <rect x="56" y="102" width="78" height="2" fill="#475569"/>
  <rect x="56" y="108" width="64" height="2" fill="#475569"/>
  <rect x="56" y="118" width="78" height="2" fill="#475569"/>
  <rect x="56" y="130" width="56" height="2" fill="#475569"/>
  <rect x="56" y="144" width="40" height="6" rx="3" fill="#2563eb"/>
  <circle cx="-10" cy="170" r="36" fill="#f97316"/>
</svg>`.trim();

const THUMB_GOLDEN = `
<svg viewBox="0 0 140 180" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">
  <rect width="140" height="180" fill="#ffffff"/>
  <rect x="42" y="14" width="56" height="6" rx="1" fill="#b45309"/>
  <rect x="54" y="23" width="32" height="2.5" rx="0.5" fill="#d97706"/>
  <rect x="14" y="32" width="112" height="3" fill="#d97706"/>
  <rect x="14" y="37" width="112" height="1" fill="#fcd34d"/>
  <rect x="14" y="47" width="36" height="3" rx="0.5" fill="#b45309"/>
  <line x1="14" y1="53" x2="126" y2="53" stroke="#fde68a" stroke-width="1"/>
  <rect x="14" y="59" width="112" height="2" fill="#cbd5e1"/>
  <rect x="14" y="64" width="96" height="2" fill="#cbd5e1"/>
  <rect x="14" y="69" width="104" height="2" fill="#cbd5e1"/>
  <rect x="14" y="80" width="48" height="3" rx="0.5" fill="#b45309"/>
  <line x1="14" y1="86" x2="126" y2="86" stroke="#fde68a" stroke-width="1"/>
  <rect x="14" y="92" width="112" height="2" fill="#cbd5e1"/>
  <rect x="14" y="97" width="88" height="2" fill="#cbd5e1"/>
  <rect x="14" y="108" width="40" height="3" rx="0.5" fill="#b45309"/>
  <line x1="14" y1="114" x2="126" y2="114" stroke="#fde68a" stroke-width="1"/>
  <rect x="14" y="120" width="112" height="2" fill="#cbd5e1"/>
  <rect x="14" y="125" width="94" height="2" fill="#cbd5e1"/>
  <rect x="14" y="136" width="32" height="3" rx="0.5" fill="#b45309"/>
  <line x1="14" y1="142" x2="126" y2="142" stroke="#fde68a" stroke-width="1"/>
  <rect x="14" y="148" width="112" height="2" fill="#cbd5e1"/>
  <rect x="14" y="153" width="70" height="2" fill="#cbd5e1"/>
</svg>`.trim();

const THUMB_FOREST = `
<svg viewBox="0 0 140 180" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">
  <rect width="140" height="180" fill="#ffffff"/>
  <rect x="14" y="14" width="4" height="22" rx="1" fill="#15803d"/>
  <rect x="24" y="15" width="58" height="7" rx="1" fill="#0f172a"/>
  <rect x="24" y="27" width="34" height="3" rx="0.5" fill="#15803d"/>
  <rect x="24" y="34" width="52" height="2" fill="#cbd5e1"/>
  <rect x="14" y="50" width="3" height="9" fill="#15803d"/>
  <rect x="21" y="51" width="40" height="3" rx="0.5" fill="#0f172a"/>
  <rect x="14" y="66" width="112" height="2" fill="#cbd5e1"/>
  <rect x="14" y="71" width="100" height="2" fill="#cbd5e1"/>
  <rect x="14" y="76" width="108" height="2" fill="#cbd5e1"/>
  <rect x="14" y="88" width="3" height="9" fill="#15803d"/>
  <rect x="21" y="89" width="52" height="3" rx="0.5" fill="#0f172a"/>
  <rect x="14" y="105" width="34" height="2" fill="#15803d"/>
  <rect x="14" y="111" width="60" height="2" fill="#cbd5e1"/>
  <rect x="14" y="126" width="3" height="9" fill="#15803d"/>
  <rect x="21" y="127" width="44" height="3" rx="0.5" fill="#0f172a"/>
  <rect x="14" y="143" width="112" height="2" fill="#cbd5e1"/>
  <rect x="14" y="148" width="90" height="2" fill="#cbd5e1"/>
  <rect x="14" y="160" width="3" height="9" fill="#15803d"/>
  <rect x="21" y="161" width="36" height="3" rx="0.5" fill="#0f172a"/>
</svg>`.trim();

const THUMB_NORDIC = `
<svg viewBox="0 0 140 180" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">
  <rect width="140" height="180" fill="#ffffff"/>
  <rect x="46" y="16" width="48" height="5" rx="0.5" fill="#94a3b8"/>
  <rect x="56" y="26" width="28" height="2" fill="#cbd5e1"/>
  <rect x="40" y="34" width="60" height="1.5" fill="#cbd5e1"/>
  <rect x="26" y="48" width="88" height="2" fill="#cbd5e1"/>
  <rect x="26" y="54" width="70" height="2" fill="#cbd5e1"/>
  <rect x="52" y="66" width="36" height="2" fill="#94a3b8"/>
  <rect x="64" y="71" width="12" height="1" fill="#cbd5e1"/>
  <rect x="26" y="84" width="88" height="2" fill="#cbd5e1"/>
  <rect x="26" y="90" width="76" height="2" fill="#cbd5e1"/>
  <rect x="52" y="102" width="36" height="2" fill="#94a3b8"/>
  <rect x="64" y="107" width="12" height="1" fill="#cbd5e1"/>
  <rect x="26" y="120" width="88" height="2" fill="#cbd5e1"/>
  <rect x="26" y="126" width="60" height="2" fill="#cbd5e1"/>
  <rect x="26" y="144" width="36" height="2" fill="#94a3b8"/>
  <rect x="26" y="150" width="32" height="2" fill="#cbd5e1"/>
  <rect x="78" y="144" width="36" height="2" fill="#94a3b8"/>
  <rect x="78" y="150" width="30" height="2" fill="#cbd5e1"/>
</svg>`.trim();

const THUMB_EDITORIAL = `
<svg viewBox="0 0 140 180" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">
  <rect width="140" height="180" fill="#ffffff"/>
  <rect x="14" y="12" width="64" height="7" rx="1" fill="#0f172a"/>
  <rect x="14" y="23" width="36" height="3" rx="0.5" fill="#be185d"/>
  <rect x="14" y="30" width="20" height="2" fill="#db2777"/>
  <rect x="14" y="40" width="30" height="3" rx="0.5" fill="#be185d"/>
  <line x1="14" y1="46" x2="126" y2="46" stroke="#fbcfe8" stroke-width="1"/>
  <line x1="22" y1="56" x2="22" y2="150" stroke="#fbcfe8" stroke-width="1.5"/>
  <rect x="28" y="54" width="28" height="2" fill="#db2777"/>
  <circle cx="22" cy="62" r="2.5" fill="#db2777"/>
  <rect x="28" y="60" width="46" height="3" rx="0.5" fill="#0f172a"/>
  <rect x="28" y="67" width="34" height="2" fill="#94a3b8"/>
  <rect x="28" y="73" width="70" height="2" fill="#cbd5e1"/>
  <rect x="28" y="79" width="56" height="2" fill="#cbd5e1"/>
  <rect x="28" y="92" width="28" height="2" fill="#db2777"/>
  <circle cx="22" cy="100" r="2.5" fill="#db2777"/>
  <rect x="28" y="98" width="42" height="3" rx="0.5" fill="#0f172a"/>
  <rect x="28" y="105" width="30" height="2" fill="#94a3b8"/>
  <rect x="28" y="111" width="70" height="2" fill="#cbd5e1"/>
  <rect x="14" y="126" width="30" height="3" rx="0.5" fill="#be185d"/>
  <line x1="14" y1="132" x2="126" y2="132" stroke="#fbcfe8" stroke-width="1"/>
  <rect x="14" y="138" width="112" height="2" fill="#cbd5e1"/>
  <rect x="14" y="143" width="98" height="2" fill="#cbd5e1"/>
</svg>`.trim();

const THUMB_BURGUNDY = `
<svg viewBox="0 0 140 180" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">
  <rect width="140" height="180" fill="#ffffff"/>
  <rect x="14" y="14" width="66" height="6" rx="1" fill="#7f1d1d"/>
  <rect x="14" y="24" width="40" height="2.5" fill="#94a3b8"/>
  <rect x="14" y="30" width="56" height="2" fill="#cbd5e1"/>
  <rect x="14" y="44" width="5" height="5" fill="#7f1d1d"/>
  <rect x="23" y="44" width="44" height="3" rx="0.5" fill="#7f1d1d"/>
  <line x1="14" y1="52" x2="126" y2="52" stroke="#fecaca" stroke-width="1"/>
  <rect x="14" y="58" width="112" height="2" fill="#cbd5e1"/>
  <rect x="14" y="63" width="94" height="2" fill="#cbd5e1"/>
  <rect x="14" y="74" width="5" height="5" fill="#7f1d1d"/>
  <rect x="23" y="74" width="52" height="3" rx="0.5" fill="#7f1d1d"/>
  <line x1="14" y1="82" x2="126" y2="82" stroke="#fecaca" stroke-width="1"/>
  <rect x="14" y="88" width="112" height="2" fill="#cbd5e1"/>
  <rect x="14" y="93" width="80" height="2" fill="#cbd5e1"/>
  <rect x="14" y="104" width="5" height="5" fill="#7f1d1d"/>
  <rect x="23" y="104" width="38" height="3" rx="0.5" fill="#7f1d1d"/>
  <line x1="14" y1="112" x2="126" y2="112" stroke="#fecaca" stroke-width="1"/>
  <rect x="14" y="118" width="112" height="2" fill="#cbd5e1"/>
  <rect x="14" y="123" width="60" height="2" fill="#cbd5e1"/>
  <rect x="14" y="134" width="5" height="5" fill="#7f1d1d"/>
  <rect x="23" y="134" width="46" height="3" rx="0.5" fill="#7f1d1d"/>
  <line x1="14" y1="142" x2="126" y2="142" stroke="#fecaca" stroke-width="1"/>
  <rect x="14" y="148" width="112" height="2" fill="#cbd5e1"/>
  <rect x="14" y="153" width="86" height="2" fill="#cbd5e1"/>
</svg>`.trim();

const THUMB_OCEAN = `
<svg viewBox="0 0 140 180" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">
  <rect x="0" y="0" width="46" height="180" fill="#f0fdfa"/>
  <circle cx="23" cy="20" r="10" fill="#0d9488"/>
  <text x="23" y="24" text-anchor="middle" fill="#ffffff" font-size="8" font-weight="bold" font-family="sans-serif">CV</text>
  <rect x="7" y="38" width="30" height="2.5" fill="#115e59"/>
  <rect x="7" y="44" width="22" height="2" fill="#0f766e"/>
  <rect x="7" y="56" width="30" height="2" fill="#99f6e4"/>
  <rect x="7" y="62" width="24" height="2" fill="#99f6e4"/>
  <rect x="7" y="68" width="28" height="2" fill="#99f6e4"/>
  <rect x="7" y="80" width="26" height="2" fill="#5eead4"/>
  <rect x="7" y="86" width="20" height="2" fill="#5eead4"/>
  <rect x="7" y="96" width="30" height="2" fill="#99f6e4"/>
  <rect x="7" y="102" width="22" height="2" fill="#99f6e4"/>
  <rect x="54" y="14" width="72" height="6" rx="1" fill="#0f172a"/>
  <rect x="54" y="24" width="40" height="2.5" fill="#0f766e"/>
  <rect x="54" y="36" width="3" height="9" fill="#0d9488"/>
  <rect x="61" y="37" width="42" height="3" rx="0.5" fill="#0f172a"/>
  <rect x="54" y="52" width="76" height="2" fill="#cbd5e1"/>
  <rect x="54" y="57" width="64" height="2" fill="#cbd5e1"/>
  <rect x="54" y="70" width="3" height="9" fill="#0d9488"/>
  <rect x="61" y="71" width="36" height="3" rx="0.5" fill="#0f172a"/>
  <rect x="54" y="86" width="76" height="2" fill="#cbd5e1"/>
  <rect x="54" y="91" width="56" height="2" fill="#cbd5e1"/>
  <rect x="54" y="104" width="3" height="9" fill="#0d9488"/>
  <rect x="61" y="105" width="46" height="3" rx="0.5" fill="#0f172a"/>
  <rect x="54" y="120" width="76" height="2" fill="#cbd5e1"/>
  <rect x="54" y="125" width="62" height="2" fill="#cbd5e1"/>
</svg>`.trim();

const THUMB_AZURE = `
<svg viewBox="0 0 140 180" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">
  <rect x="0" y="0" width="140" height="34" fill="#0369a1"/>
  <rect x="42" y="10" width="56" height="6" rx="1" fill="#ffffff"/>
  <rect x="52" y="20" width="36" height="2.5" fill="#bae6fd"/>
  <rect x="0" y="40" width="36" height="180" fill="#f0f9ff"/>
  <rect x="6" y="48" width="24" height="2" fill="#0369a1"/>
  <rect x="6" y="56" width="18" height="4" rx="2" fill="#e0f2fe"/>
  <rect x="6" y="64" width="22" height="4" rx="2" fill="#e0f2fe"/>
  <rect x="6" y="76" width="26" height="2" fill="#7dd3fc"/>
  <rect x="6" y="82" width="18" height="2" fill="#7dd3fc"/>
  <rect x="44" y="44" width="86" height="2" fill="#bae6fd"/>
  <rect x="44" y="50" width="72" height="2" fill="#e2e8f0"/>
  <rect x="44" y="56" width="80" height="2" fill="#e2e8f0"/>
  <rect x="44" y="68" width="30" height="3" rx="0.5" fill="#0369a1"/>
  <line x1="44" y1="74" x2="130" y2="74" stroke="#e0f2fe" stroke-width="1"/>
  <rect x="44" y="80" width="86" height="2" fill="#e2e8f0"/>
  <rect x="44" y="85" width="68" height="2" fill="#e2e8f0"/>
  <rect x="44" y="97" width="30" height="3" rx="0.5" fill="#0369a1"/>
  <line x1="44" y1="103" x2="130" y2="103" stroke="#e0f2fe" stroke-width="1"/>
  <rect x="44" y="109" width="86" height="2" fill="#e2e8f0"/>
  <rect x="44" y="114" width="60" height="2" fill="#e2e8f0"/>
</svg>`.trim();

const THUMB_MIDNIGHT = `
<svg viewBox="0 0 140 180" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">
  <rect x="0" y="0" width="46" height="180" fill="#1e1b4b"/>
  <circle cx="23" cy="20" r="10" fill="#7c3aed"/>
  <text x="23" y="24" text-anchor="middle" fill="#ffffff" font-size="8" font-weight="bold" font-family="sans-serif">CV</text>
  <rect x="7" y="38" width="30" height="3" fill="#ffffff"/>
  <rect x="7" y="45" width="22" height="2" fill="#c4b5fd"/>
  <rect x="7" y="57" width="30" height="2" fill="#a78bfa"/>
  <rect x="7" y="63" width="24" height="2" fill="#a78bfa"/>
  <rect x="7" y="69" width="28" height="2" fill="#a78bfa"/>
  <rect x="7" y="79" width="16" height="6" rx="3" fill="#4c1d95"/>
  <rect x="25" y="79" width="14" height="6" rx="3" fill="#4c1d95"/>
  <rect x="7" y="91" width="20" height="6" rx="3" fill="#4c1d95"/>
  <rect x="54" y="36" width="42" height="7" rx="3.5" fill="#8b5cf6"/>
  <rect x="54" y="52" width="76" height="2" fill="#cbd5e1"/>
  <rect x="54" y="57" width="64" height="2" fill="#cbd5e1"/>
  <rect x="54" y="68" width="38" height="7" rx="3.5" fill="#8b5cf6"/>
  <rect x="54" y="84" width="76" height="2" fill="#cbd5e1"/>
  <rect x="54" y="89" width="58" height="2" fill="#cbd5e1"/>
  <rect x="54" y="100" width="34" height="7" rx="3.5" fill="#a78bfa"/>
  <rect x="54" y="116" width="76" height="2" fill="#cbd5e1"/>
  <rect x="54" y="121" width="70" height="2" fill="#cbd5e1"/>
  <rect x="54" y="132" width="44" height="7" rx="3.5" fill="#8b5cf6"/>
  <rect x="54" y="148" width="76" height="2" fill="#cbd5e1"/>
</svg>`.trim();

const THUMB_TROPICAL = `
<svg viewBox="0 0 140 180" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">
  <rect x="0" y="0" width="46" height="180" fill="#134e4a"/>
  <circle cx="23" cy="20" r="10" fill="#f43f5e"/>
  <text x="23" y="24" text-anchor="middle" fill="#ffffff" font-size="8" font-weight="bold" font-family="sans-serif">CV</text>
  <rect x="7" y="38" width="30" height="3" fill="#ffffff"/>
  <rect x="7" y="45" width="22" height="2" fill="#fda4af"/>
  <rect x="7" y="57" width="30" height="2" fill="#fb7185"/>
  <rect x="7" y="63" width="24" height="2" fill="#fb7185"/>
  <rect x="7" y="69" width="28" height="2" fill="#fb7185"/>
  <rect x="7" y="79" width="16" height="6" rx="3" fill="#ffffff" fill-opacity="0.16"/>
  <rect x="25" y="79" width="14" height="6" rx="3" fill="#ffffff" fill-opacity="0.16"/>
  <rect x="7" y="91" width="20" height="6" rx="3" fill="#ffffff" fill-opacity="0.16"/>
  <rect x="54" y="36" width="42" height="7" rx="3.5" fill="#f43f5e"/>
  <rect x="54" y="52" width="76" height="2" fill="#cbd5e1"/>
  <rect x="54" y="57" width="64" height="2" fill="#cbd5e1"/>
  <rect x="54" y="68" width="38" height="7" rx="3.5" fill="#f43f5e"/>
  <rect x="54" y="84" width="76" height="2" fill="#cbd5e1"/>
  <rect x="54" y="89" width="58" height="2" fill="#cbd5e1"/>
  <rect x="54" y="100" width="40" height="7" rx="3.5" fill="#fb923c"/>
  <rect x="54" y="116" width="76" height="2" fill="#cbd5e1"/>
  <rect x="54" y="121" width="70" height="2" fill="#cbd5e1"/>
  <rect x="54" y="132" width="44" height="7" rx="3.5" fill="#f43f5e"/>
  <rect x="54" y="148" width="76" height="2" fill="#cbd5e1"/>
</svg>`.trim();

const THUMB_CORPORATE = `
<svg viewBox="0 0 140 180" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">
  <rect x="0" y="0" width="140" height="32" fill="#1e293b"/>
  <rect x="14" y="9" width="62" height="6" rx="1" fill="#ffffff"/>
  <rect x="14" y="19" width="22" height="2" fill="#d97706"/>
  <rect x="42" y="19" width="34" height="2" fill="#cbd5e1"/>
  <rect x="0" y="32" width="42" height="148" fill="#f1f5f9"/>
  <circle cx="21" cy="50" r="9" fill="#cbd5e1"/>
  <rect x="6" y="66" width="4" height="4" fill="#d97706"/>
  <rect x="13" y="67" width="24" height="2" fill="#334155"/>
  <rect x="6" y="76" width="4" height="4" fill="#d97706"/>
  <rect x="13" y="77" width="20" height="2" fill="#64748b"/>
  <rect x="6" y="86" width="4" height="4" fill="#d97706"/>
  <rect x="13" y="87" width="26" height="2" fill="#64748b"/>
  <rect x="6" y="100" width="4" height="4" fill="#d97706"/>
  <rect x="13" y="101" width="22" height="2" fill="#334155"/>
  <rect x="50" y="44" width="4" height="5" fill="#d97706"/>
  <rect x="58" y="45" width="40" height="3" rx="0.5" fill="#1e293b"/>
  <line x1="50" y1="52" x2="132" y2="52" stroke="#e2e8f0" stroke-width="1"/>
  <rect x="50" y="58" width="82" height="2" fill="#cbd5e1"/>
  <rect x="50" y="63" width="66" height="2" fill="#cbd5e1"/>
  <rect x="50" y="74" width="4" height="5" fill="#d97706"/>
  <rect x="58" y="75" width="48" height="3" rx="0.5" fill="#1e293b"/>
  <line x1="50" y1="82" x2="132" y2="82" stroke="#e2e8f0" stroke-width="1"/>
  <rect x="50" y="88" width="82" height="2" fill="#cbd5e1"/>
  <rect x="50" y="93" width="58" height="2" fill="#cbd5e1"/>
  <rect x="50" y="104" width="4" height="5" fill="#d97706"/>
  <rect x="58" y="105" width="34" height="3" rx="0.5" fill="#1e293b"/>
  <line x1="50" y1="112" x2="132" y2="112" stroke="#e2e8f0" stroke-width="1"/>
  <rect x="50" y="118" width="82" height="2" fill="#cbd5e1"/>
</svg>`.trim();

export const CV_TEMPLATES_RAW: ReadonlyArray<{
  id: CvTemplate;
  label: string;
  description: string;
  tags: readonly string[];
  svg: string;
}> = [
  {
    id: 'classic',
    label: 'Clásica',
    description: 'Una columna, tipografía serif, conservadora y atemporal.',
    tags: ['Una columna', 'Serif', 'ATS'],
    svg: THUMB_CLASSIC,
  },
  {
    id: 'modern',
    label: 'Moderna',
    description: 'Dos columnas, sidebar oscuro y acentos en color.',
    tags: ['Dos columnas', 'Con foto', 'Sidebar oscuro', 'ATS'],
    svg: THUMB_MODERN,
  },
  {
    id: 'minimal',
    label: 'Minimal',
    description: 'Mucho espacio en blanco, sin bordes, enfoque en el contenido.',
    tags: ['Una columna', 'Minimalista', 'ATS'],
    svg: THUMB_MINIMAL,
  },
  {
    id: 'professional',
    label: 'Profesional',
    description: 'Sidebar gris claro + cabecera azul marino con timeline.',
    tags: ['Dos columnas', 'Timeline', 'Formal'],
    svg: THUMB_PROFESSIONAL,
  },
  {
    id: 'geometric',
    label: 'Geométrica',
    description: 'Fondo oscuro, secciones con pills de colores y acento naranja.',
    tags: ['Sidebar oscuro', 'Colorido', 'Con foto'],
    svg: THUMB_GEOMETRIC,
  },
  {
    id: 'golden',
    label: 'Dorada',
    description: 'Una columna, serif y doble filete dorado bajo la cabecera.',
    tags: ['Una columna', 'Serif', 'Clásica', 'ATS'],
    svg: THUMB_GOLDEN,
  },
  {
    id: 'forest',
    label: 'Forestal',
    description: 'Una columna con barra verde junto al nombre y skills en chips.',
    tags: ['Una columna', 'Colorido', 'Skills', 'ATS'],
    svg: THUMB_FOREST,
  },
  {
    id: 'nordic',
    label: 'Nórdica',
    description: 'Minimalista y aireada, con tipografía ligera y mucho espacio en blanco.',
    tags: ['Una columna', 'Minimalista', 'Ligera', 'ATS'],
    svg: THUMB_NORDIC,
  },
  {
    id: 'editorial',
    label: 'Editorial',
    description: 'Serif con línea de tiempo y acentos magenta.',
    tags: ['Una columna', 'Serif', 'Timeline', 'Colorido'],
    svg: THUMB_EDITORIAL,
  },
  {
    id: 'burgundy',
    label: 'Vinicola',
    description: 'Una columna serif con marcadores cuadrados y color burdeos.',
    tags: ['Una columna', 'Serif', 'Clásica', 'ATS'],
    svg: THUMB_BURGUNDY,
  },
  {
    id: 'ocean',
    label: 'Océano',
    description: 'Sidebar turquesa claro con foto y acentos teal.',
    tags: ['Sidebar claro', 'Dos columnas', 'Con foto', 'Skills'],
    svg: THUMB_OCEAN,
  },
  {
    id: 'azure',
    label: 'Azulada',
    description: 'Banda azul superior y cuerpo a dos columnas.',
    tags: ['Banda superior', 'Dos columnas', 'Skills', 'Formal'],
    svg: THUMB_AZURE,
  },
  {
    id: 'midnight',
    label: 'Nocturna',
    description: 'Sidebar índigo muy oscuro con píldoras violeta.',
    tags: ['Sidebar oscuro', 'Dos columnas', 'Con foto', 'Colorido'],
    svg: THUMB_MIDNIGHT,
  },
  {
    id: 'tropical',
    label: 'Tropical',
    description: 'Sidebar verde oscuro con píldoras coral y naranja.',
    tags: ['Sidebar oscuro', 'Dos columnas', 'Con foto', 'Colorido'],
    svg: THUMB_TROPICAL,
  },
  {
    id: 'corporate',
    label: 'Corporativa',
    description: 'Banda marino con detalles dorados y sidebar gris claro.',
    tags: ['Banda superior', 'Sidebar claro', 'Con foto', 'Formal'],
    svg: THUMB_CORPORATE,
  },
];


export const CV_TEMPLATE_ACCENTS: Record<CvTemplate, string> = {
  classic: 'from-slate-700 to-slate-900',
  modern: 'from-indigo-500 to-violet-600',
  minimal: 'from-slate-400 to-slate-600',
  professional: 'from-blue-600 to-slate-800',
  geometric: 'from-amber-500 to-rose-600',
  golden: 'from-amber-500 to-yellow-700',
  forest: 'from-green-600 to-emerald-800',
  nordic: 'from-slate-300 to-slate-500',
  editorial: 'from-pink-600 to-fuchsia-700',
  burgundy: 'from-red-800 to-rose-900',
  ocean: 'from-teal-500 to-cyan-700',
  azure: 'from-sky-500 to-blue-700',
  midnight: 'from-violet-600 to-indigo-800',
  tropical: 'from-rose-500 to-orange-400',
  corporate: 'from-slate-800 to-amber-600',
};

export function buildTemplates(sanitizer: DomSanitizer): CvTemplateMeta[] {
  return CV_TEMPLATES_RAW.map(({ id, label, description, tags, svg }) => ({
    id,
    label,
    description,
    tags,
    thumbnail: sanitizer.bypassSecurityTrustHtml(svg),
  }));
}
