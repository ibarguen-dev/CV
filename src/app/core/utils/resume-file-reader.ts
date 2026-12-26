import { extractDocxText } from './docx-text';




export type ResumeFileKind = 'pdf' | 'docx' | 'text';


export const MAX_RESUME_BYTES = 5 * 1024 * 1024;


const PDF_WORKER_SRC = '/pdf.worker.min.mjs';


export function detectResumeFileKind(file: File): ResumeFileKind | null {
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();

  if (name.endsWith('.pdf') || type === 'application/pdf') return 'pdf';
  if (
    name.endsWith('.docx') ||
    type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ) {
    return 'docx';
  }
  if (
    name.endsWith('.txt') ||
    name.endsWith('.md') ||
    name.endsWith('.markdown') ||
    type.startsWith('text/')
  ) {
    return 'text';
  }
  return null;
}


export async function validateResumeFile(file: File): Promise<string | null> {
  const kind = detectResumeFileKind(file);
  if (!kind) {
    return 'Formato no admitido. Sube un PDF, un archivo de Word (.docx) o un texto (.txt, .md).';
  }
  if (file.size === 0) {
    return 'El archivo está vacío.';
  }
  if (file.size > MAX_RESUME_BYTES) {
    return `El archivo supera el máximo permitido (${Math.round(MAX_RESUME_BYTES / 1024 / 1024)} MB).`;
  }

  
  let head: Uint8Array;
  try {
    head = new Uint8Array(await file.slice(0, 8).arrayBuffer());
  } catch {
    return 'No se pudo leer el archivo.';
  }

  if (kind === 'pdf') {
    const isPdf =
      head[0] === 0x25 && head[1] === 0x50 && head[2] === 0x44 && head[3] === 0x46;
    if (!isPdf) return 'El archivo no es un PDF válido.';
  }

  if (kind === 'docx') {
    
    const isZip = head[0] === 0x50 && head[1] === 0x4b;
    if (!isZip) return 'El archivo no es un Word (.docx) válido.';
  }

  return null;
}


export async function extractResumeText(file: File): Promise<string> {
  const kind = detectResumeFileKind(file);
  if (kind === 'pdf') return extractPdfText(file);
  if (kind === 'docx') return extractDocxText(await file.arrayBuffer());
  return file.text();
}


async function extractPdfText(file: File): Promise<string> {
  const pdfjs = await import('pdfjs-dist/build/pdf.mjs');
  pdfjs.GlobalWorkerOptions.workerSrc = PDF_WORKER_SRC;

  const data = new Uint8Array(await file.arrayBuffer());
  const doc = await pdfjs.getDocument({ data, isEvalSupported: false }).promise;

  const pages: string[] = [];
  try {
    for (let page = 1; page <= doc.numPages; page++) {
      const pdfPage = await doc.getPage(page);
      const content = await pdfPage.getTextContent();
      pages.push(itemsToText(content.items));
      pdfPage.cleanup();
    }
  } finally {
    await doc.destroy();
  }

  const text = pages.join('\n\n').trim();
  if (!text) {
    throw new Error(
      'El PDF no tiene capa de texto (probablemente es un escaneo). El editor necesita un PDF con texto seleccionable.',
    );
  }
  return text;
}


interface PdfTextItem {
  str?: string;
  transform?: number[];
  hasEOL?: boolean;
}


function itemsToText(items: unknown[]): string {
  let out = '';
  let lastY: number | null = null;

  for (const raw of items) {
    const item = raw as PdfTextItem;
    if (typeof item.str !== 'string' || !item.str) continue;

    const y = item.transform?.[5];
    if (lastY !== null && y !== undefined && Math.abs(y - lastY) > 1.5) {
      out += '\n';
    } else if (out && !out.endsWith('\n') && !out.endsWith(' ')) {
      out += ' ';
    }

    out += item.str;
    if (item.hasEOL) out += '\n';
    if (y !== undefined) lastY = y;
  }

  return out
    .split('\n')
    .map((line) => line.replace(/[ \t]+/g, ' ').trim())
    .filter((line) => line.length > 0)
    .join('\n');
}
