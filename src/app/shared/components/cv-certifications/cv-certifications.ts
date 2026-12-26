import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CvBuilder } from '../../../core/service';
import { UiButton } from '../../ui';
import { Certification } from '../../model';


@Component({
  imports: [FormsModule, UiButton],
  selector: 'app-cv-certifications',
  styleUrl: './cv-certifications.css',
  templateUrl: './cv-certifications.html',
})
export class CvCertifications {
  private readonly cv = inject(CvBuilder);

  protected readonly items = this.cv.certifications;
  protected readonly isEnabled = computed(() => this.cv.enabledSections().certifications);

  protected readonly draft = signal<Certification>(this.empty());

  private empty(): Certification {
    return {
      id: '',
      name: '',
      issuer: '',
      date: '',
      credentialId: '',
      url: '',
    };
  }

  toggle(): void {
    this.cv.toggleSection('certifications');
  }

  update<K extends keyof Certification>(key: K, value: Certification[K]): void {
    this.draft.update((d) => ({ ...d, [key]: value }));
  }

  add(): void {
    const d = this.draft();
    
    if (!d.name.trim()) return;
    this.cv.addCertification({ ...d, id: this.cv.newId() });
    this.draft.set(this.empty());
  }

  remove(id: string): void {
    this.cv.removeCertification(id);
  }
}
