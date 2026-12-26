import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CvBuilder } from '../../../core/service';
import { UiButton } from '../../ui';
import { AiApplied, Experience, ImproveExperienceData } from '../../model';
import { AiAssistant } from '../ai-assistant/ai-assistant';

@Component({
  imports: [FormsModule, UiButton, AiAssistant],
  selector: 'app-cv-experience',
  styleUrl: './cv-experience.css',
  templateUrl: './cv-experience.html',
})
export class CvExperience {
  private readonly cv = inject(CvBuilder);

  protected readonly items = this.cv.experiences;
  protected readonly isComplete = computed(() => this.cv.completedSections().experiences);

  protected readonly draft = signal<Experience>(this.empty());

  
  protected readonly aiRequest = computed<ImproveExperienceData>(() => ({
    company: this.draft().company,
    position: this.draft().position,
    currentDescription: this.draft().description,
  }));

  private empty(): Experience {
    return {
      id: '',
      company: '',
      position: '',
      location: '',
      startDate: '',
      endDate: null,
      isCurrentRole: false,
      description: '',
    };
  }

  update<K extends keyof Experience>(key: K, value: Experience[K]): void {
    this.draft.update((d) => ({ ...d, [key]: value }));
  }

  add(): void {
    const d = this.draft();
    if (!d.company.trim() || !d.position.trim()) return;
    const item: Experience = {
      ...d,
      id: this.cv.newId(),
      endDate: d.isCurrentRole ? null : (d.endDate || null),
    };
    this.cv.addExperience(item);
    this.draft.set(this.empty());
  }

  remove(id: string): void {
    this.cv.removeExperience(id);
  }

  
  protected period(item: Experience): string {
    return this.cv.formatPeriod(item.startDate, item.endDate, item.isCurrentRole);
  }

  
  applySuggestion(suggestion: AiApplied): void {
    if (suggestion.kind !== 'text') return;
    this.update('description', suggestion.text);
  }
}