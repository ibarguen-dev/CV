import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CvBuilder } from '../../../core/service';
import { PersonalInfo } from '../../model';
import { validateImageFile } from '../../../core/utils/image-validator';
import { compressImage } from '../../../core/utils/image-compressor';
import { safeImageUrl } from '../../../core/utils/safe-url';


@Component({
  imports: [FormsModule],
  selector: 'app-cv-personal-info',
  styleUrl: './cv-personal-info.css',
  templateUrl: './cv-personal-info.html',
})
export class CvPersonalInfo {
  private readonly cv = inject(CvBuilder);

  protected readonly info = this.cv.personalInfo;
  protected readonly isComplete = computed(
    () => this.cv.completedSections().personalInfo,
  );

  
  protected readonly safeImageUrl = safeImageUrl;

  
  protected readonly imageError = signal<string | null>(null);

  
  protected readonly uploading = signal(false);

  
  private readonly MAX_IMAGE_BYTES = 2 * 1024 * 1024;

  
  update<K extends keyof PersonalInfo>(key: K, value: PersonalInfo[K]): void {
    this.cv.setPersonalInfo({ ...this.cv.personalInfo(), [key]: value });
  }

  
  async onImageSelected(event: Event): Promise<void> {
    this.imageError.set(null);
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    const err = await validateImageFile(file, this.MAX_IMAGE_BYTES);
    if (err) {
      this.imageError.set(err);
      input.value = '';
      return;
    }

    this.uploading.set(true);
    try {
      const dataUrl = await compressImage(file);
      this.update('profileImage', dataUrl);
    } catch (e) {
      this.imageError.set(this.extractError(e));
    } finally {
      this.uploading.set(false);
      
      input.value = '';
    }
  }

  removeImage(): void {
    this.update('profileImage', undefined);
    this.imageError.set(null);
  }

  private extractError(e: unknown): string {
    if (typeof e === 'object' && e !== null && 'error' in e) {
      const inner = (e as { error?: { message?: string } }).error;
      if (inner?.message) return inner.message;
    }
    if (e instanceof Error) return e.message;
    return 'No se pudo procesar la imagen. Inténtalo de nuevo.';
  }
}
