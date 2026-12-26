import { PdfCv } from './pdf-design';


export function fileNameFor(cv: PdfCv): string {
  const nombre = [cv.personalInfo.firstName, cv.personalInfo.lastName]
    .filter(Boolean)
    .join('-')
    .trim();
  const base = nombre ? `CV-${nombre}` : 'CV';
  const limpio = base
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/[^\w\-]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return `${limpio || 'CV'}.pdf`;
}
