import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CvBuilder } from '../../../core/service';
import { Language } from '../../model';

@Component({
  imports: [FormsModule],
  selector: 'app-cv-languages',
  styleUrl: './cv-languages.css',
  templateUrl: './cv-languages.html',
})
export class CvLanguages {
  private readonly cv = inject(CvBuilder);

  protected readonly items = this.cv.languages;
  protected readonly isEnabled = computed(() => this.cv.enabledSections().languages);

  protected readonly draftName = signal<string>('');
  protected readonly draftLevel = signal<Language['level']>('B1');

  protected readonly levels: Array<Language['level']> = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'native'];

  toggle(): void {
    this.cv.toggleSection('languages');
  }

  add(): void {
    const name = this.draftName().trim();
    if (!name) return;
    this.cv.addLanguage({
      id: this.cv.newId(),
      name,
      level: this.draftLevel(),
    });
    this.draftName.set('');
    this.draftLevel.set('B1');
  }

  remove(id: string): void {
    this.cv.removeLanguage(id);
  }
}