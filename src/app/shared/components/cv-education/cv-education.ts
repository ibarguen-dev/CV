import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CvBuilder } from '../../../core/service';
import { UiButton } from '../../ui';
import { Education } from '../../model';

@Component({
  imports: [FormsModule, UiButton],
  selector: 'app-cv-education',
  styleUrl: './cv-education.css',
  templateUrl: './cv-education.html',
})
export class CvEducation {
  private readonly cv = inject(CvBuilder);

  protected readonly items = this.cv.educations;
  protected readonly isComplete = computed(() => this.cv.completedSections().educations);

  protected readonly draft = signal<Education>(this.empty());

  private empty(): Education {
    return {
      id: '',
      institution: '',
      degree: '',
      field: '',
      startDate: '',
      endDate: null,
      isCurrent: false,
      description: '',
    };
  }

  update<K extends keyof Education>(key: K, value: Education[K]): void {
    this.draft.update((d) => ({ ...d, [key]: value }));
  }

  add(): void {
    const d = this.draft();
    if (!d.institution.trim() || !d.degree.trim()) return;
    const item: Education = {
      ...d,
      id: this.cv.newId(),
      endDate: d.isCurrent ? null : (d.endDate || null),
    };
    this.cv.addEducation(item);
    this.draft.set(this.empty());
  }

  remove(id: string): void {
    this.cv.removeEducation(id);
  }
}