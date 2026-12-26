import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CvBuilder } from '../../../core/service';
import { UiButton } from '../../ui';
import { AiApplied, Skill, SuggestSkillsData } from '../../model';
import { AiAssistant } from '../ai-assistant/ai-assistant';

@Component({
  imports: [FormsModule, UiButton, AiAssistant],
  selector: 'app-cv-skills',
  styleUrl: './cv-skills.css',
  templateUrl: './cv-skills.html',
})
export class CvSkills {
  private readonly cv = inject(CvBuilder);

  protected readonly items = this.cv.skills;
  protected readonly isEnabled = computed(() => this.cv.enabledSections().skills);

  protected readonly draftName = signal<string>('');
  protected readonly draftLevel = signal<Skill['level']>('intermediate');
  protected readonly draftCategory = signal<string>('');

  
  protected readonly aiRequest = computed<SuggestSkillsData>(() => ({
    profession: this.cv.personalInfo().profession,
    experiences: this.cv.experiences().map((e) => ({
      company: e.company,
      position: e.position,
      description: e.description,
    })),
    education: this.cv.educations().map((e) => ({
      degree: e.degree,
      field: e.field,
    })),
    currentSkills: this.cv.skills().map((s) => s.name),
  }));

  protected readonly levels: Array<Skill['level']> = ['beginner', 'intermediate', 'advanced', 'expert'];

  toggle(): void {
    this.cv.toggleSection('skills');
  }

  add(): void {
    const name = this.draftName().trim();
    if (!name) return;
    this.cv.addSkill({
      id: this.cv.newId(),
      name,
      level: this.draftLevel(),
      category: this.draftCategory().trim() || undefined,
    });
    this.draftName.set('');
    this.draftCategory.set('');
    this.draftLevel.set('intermediate');
  }

  remove(id: string): void {
    this.cv.removeSkill(id);
  }

  
  applySuggestion(suggestion: AiApplied): void {
    if (suggestion.kind !== 'skills') return;
    for (const skill of suggestion.skills) {
      this.cv.addSkill({
        id: this.cv.newId(),
        name: skill.name,
        level: skill.level,
        category: skill.category?.trim() || undefined,
      });
    }
  }
}