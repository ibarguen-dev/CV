import { Injectable } from '@angular/core';
import { CvTemplate } from '../../../shared/model';
import { PdfCv } from './pdf-design';
import { PdfMode, exportCvToPdf } from './pdf-exporter';


@Injectable({ providedIn: 'root' })
export class PdfExportService {
  
  async download(cv: PdfCv, template: CvTemplate, mode: PdfMode = 'diseno'): Promise<void> {
    await exportCvToPdf(cv, template, mode);
  }
}
