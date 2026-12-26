import { CvTemplate } from '../../../shared/model';
import { toPlainText } from '../../utils/resume-text';
import { PdfCv } from './pdf-design';
import { fileNameFor } from './pdf-file';


const PREVIEW_SELECTOR = '.print-area';


const A4_WIDTH_PX = 794;


const A4_HEIGHT_PX = 1123;


export async function exportCapturePdf(cv: PdfCv, _template: CvTemplate): Promise<void> {
  const element = document.querySelector<HTMLElement>(PREVIEW_SELECTOR);
  if (!element) {
    throw new Error('No se encontró la vista previa del CV.');
  }

  const { default: html2canvas } = await import('html2canvas-pro');

  
  
  
  
  
  
  
  let canvas: HTMLCanvasElement;
  try {
    canvas = await html2canvas(element, {
      scale: 2,
      backgroundColor: '#ffffff',
      logging: false,
      useCORS: true,
      windowWidth: A4_WIDTH_PX,
      windowHeight: A4_HEIGHT_PX,
      width: A4_WIDTH_PX,
      onclone: (doc) => {
        const area = doc.querySelector<HTMLElement>(PREVIEW_SELECTOR);
        if (!area) return;

        
        
        
        area.style.width = `${A4_WIDTH_PX}px`;
        area.style.flex = 'none';
        area.style.maxWidth = 'none';
        area.style.minWidth = `${A4_WIDTH_PX}px`;
        area.style.minHeight = `${A4_HEIGHT_PX}px`;
        area.style.maxHeight = 'none';
        area.style.overflow = 'visible';

        
        
        
        const slot = area.querySelector<HTMLElement>('.preview-slot');
        if (slot) slot.style.height = 'auto';

        const sheet = area.querySelector<HTMLElement>('.preview-sheet');
        if (sheet) {
          sheet.style.transform = 'none';
          sheet.style.width = `${A4_WIDTH_PX}px`;
          sheet.style.maxWidth = 'none';
          sheet.style.boxShadow = 'none';
        }

        
        
        
        
        let hijo: Element | null = area.firstElementChild;
        while (hijo && !hijo.classList.contains('min-h-screen')) {
          const el = hijo as HTMLElement;
          el.style.display = 'block';
          el.style.width = '100%';
          hijo = hijo.firstElementChild;
        }

        
        
        
        
        
        area.querySelectorAll<HTMLElement>('.min-h-screen').forEach((n) => {
          n.style.width = `${A4_WIDTH_PX}px`;
          n.style.maxWidth = 'none';
          n.style.height = `${A4_HEIGHT_PX}px`;
          n.style.minHeight = `${A4_HEIGHT_PX}px`;
          
          
          
          n.style.alignContent = 'stretch';
          n.style.gridTemplateRows = 'minmax(auto, 1fr)';
          const alto = Math.max(A4_HEIGHT_PX, n.scrollHeight);
          n.style.height = `${alto}px`;

          const estilo = getComputedStyle(n);
          const columnas =
            estilo.display === 'grid' ? estilo.gridTemplateColumns.split(' ').length : 1;

          
          
          
          if (columnas > 1) {
            
            
            
            let env = n.parentElement;
            while (env && env !== area) {
              const el = env as HTMLElement;
              el.style.display = 'block';
              el.style.width = '100%';
              el.style.height = `${A4_HEIGHT_PX}px`;
              env = env.parentElement;
            }
            
            Array.from(n.children).forEach((columna) => {
              (columna as HTMLElement).style.height = '100%';
            });
          }
        });
      },
    });
  } catch (error) {
    
    throw new Error(
      error instanceof Error && error.message
        ? error.message
        : 'No se pudo generar el PDF a partir de la vista previa.',
    );
  }

  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });

  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const imagen = canvas.toDataURL('image/jpeg', 0.92);
  const imgH = (canvas.height * pageW) / canvas.width;

  
  
  
  const paginas = Math.max(1, Math.ceil(imgH / pageH - 0.01));
  for (let i = 0; i < paginas; i++) {
    if (i > 0) doc.addPage();
    doc.addImage(imagen, 'JPEG', 0, -i * pageH, pageW, imgH, undefined, 'FAST');
  }

  addHiddenText(doc, cv, doc.getNumberOfPages(), pageH);

  doc.save(fileNameFor(cv));
}


function addHiddenText(
  doc: import('jspdf').jsPDF,
  cv: PdfCv,
  paginas: number,
  pageH: number,
): void {
  const lineas = toPlainText(cv).split('\n').filter((l) => l.trim().length > 0);
  if (!lineas.length) return;

  const alto = 3.4;
  const porPagina = Math.floor((pageH - 24) / alto);
  const necesarias = Math.ceil(lineas.length / porPagina);
  const paginasUsadas = Math.min(necesarias, paginas);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);

  for (let pagina = 1; pagina <= paginasUsadas; pagina++) {
    doc.setPage(pagina);
    const desde = (pagina - 1) * porPagina;
    const hasta = Math.min(desde + porPagina, lineas.length);
    let y = 12;
    for (let i = desde; i < hasta; i++) {
      doc.text(lineas[i], 5, y, { renderingMode: 'invisible' });
      y += alto;
    }
  }
}
