import { Injectable, signal, computed, inject } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import {
  Certification,
  CvTemplate,
  CvTemplateMeta,
  Education,
  Experience,
  Language,
  PersonalInfo,
  Project,
  Reference,
  Skill,
  StoredCv,
  buildTemplates,
} from '../../../shared/model';
import { newRandomId } from '../../utils/random-id';
import { toPlainText } from '../../utils/resume-text';


@Injectable({ providedIn: 'root' })
export class CvBuilder {
  private readonly sanitizer = inject(DomSanitizer);

  readonly templates: ReadonlyArray<CvTemplateMeta> = buildTemplates(this.sanitizer);

  private readonly _template = signal<CvTemplate>('modern');

  
  private readonly _enabledSections = signal<{
    projects: boolean;
    skills: boolean;
    languages: boolean;
    references: boolean;
    certifications: boolean;
  }>({
    projects: false,
    skills: false,
    languages: false,
    references: false,
    certifications: false,
  });

  private readonly _personalInfo = signal<PersonalInfo>({
    firstName: '',
    lastName: '',
    profession: '',
    email: '',
    phone: '',
    city: '',
    country: '',
    linkedin: '',
    portfolio: '',
    summary: '',
  });

  private readonly _summary = signal<string>('');
  private readonly _educations = signal<Education[]>([]);
  private readonly _experiences = signal<Experience[]>([]);
  private readonly _languages = signal<Language[]>([]);
  private readonly _projects = signal<Project[]>([]);
  private readonly _references = signal<Reference[]>([]);
  private readonly _certifications = signal<Certification[]>([]);
  private readonly _skills = signal<Skill[]>([]);

  readonly template = this._template.asReadonly();
  readonly enabledSections = this._enabledSections.asReadonly();
  readonly personalInfo = this._personalInfo.asReadonly();
  readonly summary = this._summary.asReadonly();
  readonly educations = this._educations.asReadonly();
  readonly experiences = this._experiences.asReadonly();
  readonly languages = this._languages.asReadonly();
  readonly projects = this._projects.asReadonly();
  readonly references = this._references.asReadonly();
  readonly certifications = this._certifications.asReadonly();
  readonly skills = this._skills.asReadonly();

  readonly completedSections = computed(() => ({
    personalInfo:
      this._personalInfo().firstName.trim().length > 0 &&
      this._personalInfo().lastName.trim().length > 0,
    summary: this._summary().trim().length > 0,
    educations: this._educations().length > 0,
    experiences: this._experiences().length > 0,
    languages: this._languages().length > 0,
    projects: this._projects().length > 0,
    references: this._references().length > 0,
    certifications: this._certifications().length > 0,
    skills: this._skills().length > 0,
  }));

  
  setTemplate(template: CvTemplate): void {
    this._template.set(template);
  }

  
  enableSection(section: 'projects' | 'skills' | 'languages' | 'references' | 'certifications'): void {
    this._enabledSections.update((s) => ({ ...s, [section]: true }));
  }

  disableSection(section: 'projects' | 'skills' | 'languages' | 'references' | 'certifications'): void {
    this._enabledSections.update((s) => ({ ...s, [section]: false }));
  }

  toggleSection(section: 'projects' | 'skills' | 'languages' | 'references' | 'certifications'): void {
    this._enabledSections.update((s) => ({ ...s, [section]: !s[section] }));
  }

  
  setPersonalInfo(info: PersonalInfo): void {
    this._personalInfo.set(info);
  }

  
  setSummary(value: string): void {
    this._summary.set(value);
  }

  
  addEducation(item: Education): void {
    this._educations.update((list) => [...list, item]);
  }

  updateEducation(id: string, changes: Partial<Education>): void {
    this._educations.update((list) =>
      list.map((e) => (e.id === id ? { ...e, ...changes } : e)),
    );
  }

  removeEducation(id: string): void {
    this._educations.update((list) => list.filter((e) => e.id !== id));
  }

  
  addExperience(item: Experience): void {
    this._experiences.update((list) => [...list, item]);
  }

  updateExperience(id: string, changes: Partial<Experience>): void {
    this._experiences.update((list) =>
      list.map((e) => (e.id === id ? { ...e, ...changes } : e)),
    );
  }

  removeExperience(id: string): void {
    this._experiences.update((list) => list.filter((e) => e.id !== id));
  }

  
  addLanguage(item: Language): void {
    this._languages.update((list) => [...list, item]);
    this.enableSection('languages');
  }

  removeLanguage(id: string): void {
    this._languages.update((list) => list.filter((l) => l.id !== id));
  }

  
  addProject(item: Project): void {
    this._projects.update((list) => [...list, item]);
    this.enableSection('projects');
  }

  updateProject(id: string, changes: Partial<Project>): void {
    this._projects.update((list) =>
      list.map((p) => (p.id === id ? { ...p, ...changes } : p)),
    );
  }

  removeProject(id: string): void {
    this._projects.update((list) => list.filter((p) => p.id !== id));
  }

  
  addReference(item: Reference): void {
    this._references.update((list) => [...list, item]);
    this.enableSection('references');
  }

  removeReference(id: string): void {
    this._references.update((list) => list.filter((r) => r.id !== id));
  }

  
  addCertification(item: Certification): void {
    this._certifications.update((list) => [...list, item]);
    this.enableSection('certifications');
  }

  removeCertification(id: string): void {
    this._certifications.update((list) => list.filter((c) => c.id !== id));
  }

  
  addSkill(item: Skill): void {
    this._skills.update((list) => [...list, item]);
    this.enableSection('skills');
  }

  removeSkill(id: string): void {
    this._skills.update((list) => list.filter((s) => s.id !== id));
  }

  

  
  hydrate(input: {
    name?: string;
    templateId?: string;
    personalInfo: PersonalInfo;
    summary?: string;
    experiences: Experience[];
    education: Education[];
    skills: Skill[];
    languages: Language[];
    projects: Project[];
    references?: Reference[];
    certifications?: Certification[];
  }): void {
    const validTemplates: CvTemplate[] = [
      'classic',
      'modern',
      'minimal',
      'professional',
      'geometric',
      'golden',
      'forest',
      'nordic',
      'editorial',
      'burgundy',
      'ocean',
      'azure',
      'midnight',
      'tropical',
      'corporate',
    ];
    if (
      input.templateId &&
      validTemplates.includes(input.templateId as CvTemplate)
    ) {
      this._template.set(input.templateId as CvTemplate);
    }

    this._personalInfo.set({
      firstName: input.personalInfo.firstName ?? '',
      lastName: input.personalInfo.lastName ?? '',
      profession: input.personalInfo.profession ?? '',
      email: input.personalInfo.email ?? '',
      phone: input.personalInfo.phone ?? '',
      city: input.personalInfo.city ?? '',
      country: input.personalInfo.country ?? '',
      address: input.personalInfo.address,
      linkedin: input.personalInfo.linkedin,
      portfolio: input.personalInfo.portfolio,
      github: input.personalInfo.github,
      profileImage: input.personalInfo.profileImage,
      summary: input.personalInfo.summary,
    });

    this._summary.set(input.summary ?? input.personalInfo.summary ?? '');
    this._experiences.set(input.experiences ?? []);
    this._educations.set(input.education ?? []);
    this._skills.set(input.skills ?? []);
    this._languages.set(input.languages ?? []);
    this._projects.set(input.projects ?? []);
    
    this._references.set(input.references ?? []);
    this._certifications.set(input.certifications ?? []);

    
    this._enabledSections.set({
      projects: (input.projects ?? []).length > 0,
      skills: (input.skills ?? []).length > 0,
      languages: (input.languages ?? []).length > 0,
      references: (input.references ?? []).length > 0,
      certifications: (input.certifications ?? []).length > 0,
    });
  }

  
  reset(): void {
    this._template.set('modern');
    this._enabledSections.set({
      projects: false,
      skills: false,
      languages: false,
      references: false,
      certifications: false,
    });
    this._personalInfo.set({
      firstName: '',
      lastName: '',
      profession: '',
      email: '',
      phone: '',
      city: '',
      country: '',
      address: undefined,
      linkedin: undefined,
      portfolio: undefined,
      github: undefined,
      profileImage: undefined,
      summary: undefined,
    });
    this._summary.set('');
    this._educations.set([]);
    this._experiences.set([]);
    this._languages.set([]);
    this._projects.set([]);
    this._references.set([]);
    this._certifications.set([]);
    this._skills.set([]);
  }

  newId(): string {
    return newRandomId();
  }

  
  formatPeriod(start: string, end: string | null, isCurrent: boolean): string {
    const fmt = (d: string): string => {
      if (!d) return '';
      const [year, month] = d.split('-');
      const months = [
        'Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun',
        'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic',
      ];
      const idx = parseInt(month ?? '1', 10) - 1;
      return `${months[idx] ?? ''} ${year ?? ''}`.trim();
    };
    const s = fmt(start);
    const e = isCurrent ? 'Actualidad' : (end ? fmt(end) : '');
    return [s, e].filter(Boolean).join(' — ');
  }

  
  readonly snapshot = computed<Omit<StoredCv, 'version' | 'savedAt'>>(() => ({
    templateId: this._template(),
    personalInfo: this._personalInfo(),
    summary: this._summary(),
    experiences: this._experiences(),
    education: this._educations(),
    skills: this._skills(),
    languages: this._languages(),
    projects: this._projects(),
    references: this._references(),
    certifications: this._certifications(),
  }));

  
  hydrateFromStorage(stored: StoredCv): void {
    this.hydrate({
      templateId: stored.templateId,
      personalInfo: stored.personalInfo,
      summary: stored.summary,
      experiences: stored.experiences,
      education: stored.education,
      skills: stored.skills,
      languages: stored.languages,
      projects: stored.projects,
      references: stored.references ?? [],
      certifications: stored.certifications ?? [],
    });
  }

  
  toPlainText(): string {
    return toPlainText({
      personalInfo: this._personalInfo(),
      summary: this._summary(),
      experiences: this._experiences(),
      education: this._educations(),
      skills: this._skills(),
      languages: this._languages(),
      projects: this._projects(),
      references: this._references(),
      certifications: this._certifications(),
    });
  }
}