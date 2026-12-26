


const EOCD_SIGNATURE = 0x06054b50;

const CENTRAL_SIGNATURE = 0x02014b50;

const LOCAL_SIGNATURE = 0x04034b50;


const DOCUMENT_ENTRY = 'word/document.xml';


export async function extractDocxText(data: ArrayBuffer): Promise<string> {
  const bytes = new Uint8Array(data);
  const view = new DataView(data);

  const centralOffset = findCentralDirectory(view, bytes.length);
  if (centralOffset < 0) {
    throw new Error('El archivo no parece un Word válido (no se pudo leer su índice).');
  }

  const entry = findCentralEntry(view, centralOffset, DOCUMENT_ENTRY);
  if (!entry) {
    throw new Error('El archivo de Word no contiene el texto del documento.');
  }

  const localOffset = entry.localOffset;
  if (view.getUint32(localOffset, true) !== LOCAL_SIGNATURE) {
    throw new Error('El archivo de Word está dañado.');
  }

  
  
  const nameLength = view.getUint16(localOffset + 26, true);
  const extraLength = view.getUint16(localOffset + 28, true);
  const dataStart = localOffset + 30 + nameLength + extraLength;

  const raw = bytes.subarray(dataStart, dataStart + entry.compressedSize);
  const inflated = entry.method === 0 ? raw : await inflateRaw(raw);

  return docxXmlToText(new TextDecoder().decode(inflated));
}


function findCentralDirectory(view: DataView, length: number): number {
  const min = Math.max(0, length - 0xffff - 22);
  for (let i = length - 22; i >= min; i--) {
    if (view.getUint32(i, true) === EOCD_SIGNATURE) {
      return view.getUint32(i + 16, true);
    }
  }
  return -1;
}

interface CentralEntry {
  localOffset: number;
  compressedSize: number;
  method: number;
}


function findCentralEntry(
  view: DataView,
  centralOffset: number,
  wanted: string,
): CentralEntry | null {
  const decoder = new TextDecoder();
  let offset = centralOffset;

  
  
  for (let guard = 0; guard < 4096; guard++) {
    if (offset + 46 > view.byteLength) break;
    if (view.getUint32(offset, true) !== CENTRAL_SIGNATURE) break;

    const method = view.getUint16(offset + 10, true);
    const compressedSize = view.getUint32(offset + 20, true);
    const nameLength = view.getUint16(offset + 28, true);
    const extraLength = view.getUint16(offset + 30, true);
    const commentLength = view.getUint16(offset + 32, true);
    const localOffset = view.getUint32(offset + 42, true);
    const name = decoder.decode(
      new Uint8Array(view.buffer, view.byteOffset + offset + 46, nameLength),
    );

    if (name === wanted) {
      return { localOffset, compressedSize, method };
    }

    offset += 46 + nameLength + extraLength + commentLength;
  }

  return null;
}


async function inflateRaw(data: Uint8Array): Promise<Uint8Array> {
  if (typeof DecompressionStream === 'undefined') {
    throw new Error('Este navegador no puede descomprimir archivos Word.');
  }
  
  
  const copy = new Uint8Array(data.length);
  copy.set(data);
  const stream = new Blob([copy.buffer])
    .stream()
    .pipeThrough(new DecompressionStream('deflate-raw'));
  const buffer = await new Response(stream).arrayBuffer();
  return new Uint8Array(buffer);
}


function docxXmlToText(xml: string): string {
  const doc = new DOMParser().parseFromString(xml, 'application/xml');
  const paragraphs = doc.getElementsByTagName('w:p');
  const lines: string[] = [];

  for (let i = 0; i < paragraphs.length; i++) {
    const text = paragraphText(paragraphs[i]);
    if (text.trim()) lines.push(text.trim());
  }

  return lines.join('\n');
}


function paragraphText(paragraph: Element): string {
  let out = '';

  const walk = (node: Node): void => {
    const children = node.childNodes;
    for (let i = 0; i < children.length; i++) {
      const child = children[i];
      if (child.nodeType === Node.TEXT_NODE) {
        out += child.nodeValue ?? '';
        continue;
      }
      if (child.nodeType !== Node.ELEMENT_NODE) continue;

      const el = child as Element;
      switch (el.localName) {
        case 't':
          out += el.textContent ?? '';
          break;
        case 'tab':
          out += '\t';
          break;
        case 'br':
        case 'cr':
          out += '\n';
          break;
        case 'del':
          
          break;
        default:
          walk(el);
      }
    }
  };

  walk(paragraph);
  return out;
}
