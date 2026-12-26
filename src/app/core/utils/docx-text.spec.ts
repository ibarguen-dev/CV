import { extractDocxText } from './docx-text';


function buildZip(entries: Record<string, string>): ArrayBuffer {
  const encoder = new TextEncoder();
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;
  let count = 0;

  for (const [name, content] of Object.entries(entries)) {
    const nameBytes = encoder.encode(name);
    const dataBytes = encoder.encode(content);

    const local = new Uint8Array(30 + nameBytes.length + dataBytes.length);
    const lv = new DataView(local.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true); 
    lv.setUint16(6, 0, true); 
    lv.setUint16(8, 0, true); 
    lv.setUint16(10, 0, true); 
    lv.setUint16(12, 0, true); 
    lv.setUint32(14, 0, true); 
    lv.setUint32(18, dataBytes.length, true);
    lv.setUint32(22, dataBytes.length, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true); 
    local.set(nameBytes, 30);
    local.set(dataBytes, 30 + nameBytes.length);
    localParts.push(local);

    const central = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(central.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true); 
    cv.setUint16(6, 20, true); 
    cv.setUint16(8, 0, true);
    cv.setUint16(10, 0, true); 
    cv.setUint16(12, 0, true); 
    cv.setUint16(14, 0, true); 
    cv.setUint32(16, 0, true); 
    cv.setUint32(20, dataBytes.length, true);
    cv.setUint32(24, dataBytes.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true); 
    cv.setUint16(32, 0, true); 
    cv.setUint16(34, 0, true); 
    cv.setUint16(36, 0, true); 
    cv.setUint32(38, 0, true); 
    cv.setUint32(42, offset, true); 
    central.set(nameBytes, 46);
    centralParts.push(central);

    offset += local.length;
    count++;
  }

  const centralSize = centralParts.reduce((sum, part) => sum + part.length, 0);

  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, count, true);
  ev.setUint16(10, count, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  const out = new Uint8Array(offset + centralSize + eocd.length);
  let position = 0;
  for (const part of [...localParts, ...centralParts, eocd]) {
    out.set(part, position);
    position += part.length;
  }
  return out.buffer;
}

const DOCUMENT_XML = `<?xml version="1.0" encoding="UTF-8"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    <w:p><w:r><w:t>MARÍA GARCÍA</w:t></w:r></w:p>
    <w:p><w:r><w:t>Desarrolladora</w:t></w:r><w:r><w:tab/><w:t>Full Stack</w:t></w:r></w:p>
    <w:p><w:r><w:t>EXPERIENCIA</w:t></w:r></w:p>
    <w:p><w:r><w:t>Full Stack Developer</w:t></w:r><w:r><w:br/><w:t>Acme S.A.</w:t></w:r></w:p>
  </w:body>
</w:document>`;

describe('extractDocxText', () => {
  it('extrae el texto de los párrafos del documento', async () => {
    const data = buildZip({ 'word/document.xml': DOCUMENT_XML });
    const text = await extractDocxText(data);

    expect(text.split('\n')).toEqual([
      'MARÍA GARCÍA',
      'Desarrolladora\tFull Stack',
      'EXPERIENCIA',
      
      'Full Stack Developer',
      'Acme S.A.',
    ]);
  });

  it('falla con un archivo que no es un ZIP', async () => {
    const data = new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8]).buffer;
    await expect(extractDocxText(data)).rejects.toThrow(/Word/);
  });

  it('falla si el ZIP no contiene el documento', async () => {
    const data = buildZip({ 'otro/archivo.xml': '<x/>' });
    await expect(extractDocxText(data)).rejects.toThrow(/documento/);
  });
});
