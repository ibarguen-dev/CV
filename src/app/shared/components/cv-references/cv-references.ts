import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CvBuilder } from '../../../core/service';
import { UiButton } from '../../ui';
import { Reference } from '../../model';


@Component({
  imports: [FormsModule, UiButton],
  selector: 'app-cv-references',
  styleUrl: './cv-references.css',
  templateUrl: './cv-references.html',
})
export class CvReferences {
  private readonly cv = inject(CvBuilder);

  protected readonly items = this.cv.references;
  protected readonly isEnabled = computed(() => this.cv.enabledSections().references);

  protected readonly draft = signal<Reference>(this.empty());

  private empty(): Reference {
    return {
      id: '',
      name: '',
      position: '',
      company: '',
      relationship: '',
      email: '',
      phone: '',
    };
  }

  toggle(): void {
    this.cv.toggleSection('references');
  }

  update<K extends keyof Reference>(key: K, value: Reference[K]): void {
    this.draft.update((d) => ({ ...d, [key]: value }));
  }

  add(): void {
    const d = this.draft();
    
    if (!d.name.trim()) return;
    this.cv.addReference({ ...d, id: this.cv.newId() });
    this.draft.set(this.empty());
  }

  remove(id: string): void {
    this.cv.removeReference(id);
  }
}
