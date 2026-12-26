import { CvTemplate } from '../../../shared/model';
import { PdfCv, pdfDesignFor } from './pdf-design';
import { fileNameFor } from './pdf-file';

export { fileNameFor };


export type PdfMode = 'diseno' | 'texto';


export async function exportCvToPdf(
  cv: PdfCv,
  template: CvTemplate,
  mode: PdfMode = 'diseno',
): Promise<void> {
  if (mode === 'texto') {
    const design = pdfDesignFor(template);
    if (design) {
      const { PdfRenderer } = await import('./pdf-renderer');
      const doc = new PdfRenderer(design).render(cv);
      doc.save(fileNameFor(cv));
      return;
    }
    
  }

  const { exportCapturePdf } = await import('./pdf-capture');
  await exportCapturePdf(cv, template);
}
