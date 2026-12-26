import { Component } from '@angular/core';
import { CvPreviewBase } from '../cv-preview-base';

@Component({
  imports: [],
  selector: 'app-cv-preview-professional',
  styleUrl: './cv-preview-professional.css',
  templateUrl: './cv-preview-professional.html',
})
export class CvPreviewProfessional extends CvPreviewBase {
  
  joinNonEmpty(parts: Array<string | null | undefined>, sep: string = ', '): string {
    return parts.filter((p): p is string => !!p && p.length > 0).join(sep);
  }
}
