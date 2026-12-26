import { computed, inject } from '@angular/core';
import { CvBuilder } from '../../core/service';
import { formatMonth } from '../../core/utils/date-format';
import { safeImageUrl, safeUrl } from '../../core/utils/safe-url';


export abstract class CvPreviewBase {
  protected readonly cv = inject(CvBuilder);

  protected readonly info = this.cv.personalInfo;
  protected readonly summary = this.cv.summary;
  protected readonly educations = this.cv.educations;
  protected readonly experiences = this.cv.experiences;
  protected readonly languages = this.cv.languages;
  protected readonly projects = this.cv.projects;
  protected readonly references = this.cv.references;
  protected readonly certifications = this.cv.certifications;
  protected readonly skills = this.cv.skills;
  protected readonly enabled = this.cv.enabledSections;

  protected readonly safeUrl = safeUrl;
  protected readonly safeImageUrl = safeImageUrl;

  protected readonly fullName = computed(() => {
    const i = this.info();
    return [i.firstName, i.lastName].filter(Boolean).join(' ') || 'Tu nombre';
  });

  protected readonly initials = computed(() => {
    const i = this.info();
    const f = i.firstName.trim().charAt(0).toUpperCase();
    const l = i.lastName.trim().charAt(0).toUpperCase();
    return f + l || 'CV';
  });

  protected readonly location = computed(() => {
    const i = this.info();
    return [i.city, i.country].filter(Boolean).join(', ');
  });

  
  protected readonly contactLine = computed<string[]>(() => {
    const i = this.info();
    const parts: string[] = [];
    if (i.email) parts.push(i.email);
    if (i.phone) parts.push(i.phone);
    if (i.city || i.country) parts.push([i.city, i.country].filter(Boolean).join(', '));
    if (i.linkedin) parts.push(i.linkedin);
    if (i.portfolio) parts.push(i.portfolio);
    return parts;
  });

  
  protected readonly isEmpty = computed(() => {
    const c = this.cv.completedSections();
    return (
      !c.personalInfo &&
      !c.summary &&
      !c.educations &&
      !c.experiences &&
      !c.languages &&
      !c.projects &&
      !c.skills
    );
  });

  formatPeriod(start: string, end: string | null, isCurrent: boolean): string {
    return this.cv.formatPeriod(start, end, isCurrent);
  }

  
  formatCertificationDate(date: string | null | undefined): string {
    return formatMonth(date);
  }
}
