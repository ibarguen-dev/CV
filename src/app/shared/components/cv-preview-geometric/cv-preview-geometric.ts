import { Component } from '@angular/core';
import { CvPreviewBase } from '../cv-preview-base';

@Component({
  imports: [],
  selector: 'app-cv-preview-geometric',
  styleUrl: './cv-preview-geometric.css',
  templateUrl: './cv-preview-geometric.html',
})
export class CvPreviewGeometric extends CvPreviewBase {
  
  yearOnly(date: string | null): string {
    if (!date) return '';
    const [year] = date.split('-');
    return year ?? '';
  }

  
  joinNonEmpty(parts: Array<string | null | undefined>, sep: string = ', '): string {
    return parts.filter((p): p is string => !!p && p.length > 0).join(sep);
  }
}
