import {
  MAX_RESUME_BYTES,
  detectResumeFileKind,
  validateResumeFile,
} from './resume-file-reader';

describe('detectResumeFileKind', () => {
  it('reconoce el PDF por la extensión', () => {
    const file = new File(['x'], 'cv.pdf', { type: 'application/pdf' });
    expect(detectResumeFileKind(file)).toBe('pdf');
  });

  it('reconoce el Word por la extensión', () => {
    const file = new File(['x'], 'cv.docx', {
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    });
    expect(detectResumeFileKind(file)).toBe('docx');
  });

  it('reconoce los textos', () => {
    expect(detectResumeFileKind(new File(['x'], 'cv.txt'))).toBe('text');
    expect(detectResumeFileKind(new File(['x'], 'cv.md'))).toBe('text');
  });

  it('devuelve null para un formato no admitido', () => {
    expect(detectResumeFileKind(new File(['x'], 'cv.doc'))).toBeNull();
    expect(detectResumeFileKind(new File(['x'], 'cv.exe'))).toBeNull();
  });
});

describe('validateResumeFile', () => {
  it('acepta un PDF con los bytes mágicos correctos', async () => {
    const file = new File(['%PDF-1.7\n...'], 'cv.pdf', { type: 'application/pdf' });
    await expect(validateResumeFile(file)).resolves.toBeNull();
  });

  it('acepta un .docx (ZIP) con los bytes mágicos correctos', async () => {
    const file = new File(['PKresto'], 'cv.docx', {
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    });
    await expect(validateResumeFile(file)).resolves.toBeNull();
  });

  it('rechaza un formato no admitido', async () => {
    const file = new File(['x'], 'cv.exe');
    await expect(validateResumeFile(file)).resolves.toContain('Formato no admitido');
  });

  it('rechaza un archivo vacío', async () => {
    const file = new File([], 'cv.txt');
    await expect(validateResumeFile(file)).resolves.toContain('vacío');
  });

  it('rechaza un archivo que supera el tamaño máximo', async () => {
    const file = new File(['x'], 'cv.txt');
    Object.defineProperty(file, 'size', { value: MAX_RESUME_BYTES + 1 });
    await expect(validateResumeFile(file)).resolves.toContain('máximo');
  });

  it('rechaza un PDF que no lo es (la extensión miente)', async () => {
    const file = new File(['esto no es un pdf'], 'cv.pdf', { type: 'application/pdf' });
    await expect(validateResumeFile(file)).resolves.toContain('no es un PDF');
  });
});
