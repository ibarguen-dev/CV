import { compressImage } from './image-compressor';


describe('compressImage', () => {
  function pngFile(name = 'foto.png', bytes = 32): File {
    const data = new Uint8Array(bytes);
    data[0] = 0x89;
    data[1] = 0x50;
    data[2] = 0x4e;
    data[3] = 0x47;
    return new File([data], name, { type: 'image/png' });
  }

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('devuelve un data URL', async () => {
    const result = await compressImage(pngFile());

    expect(result.startsWith('data:')).toBe(true);
    expect(result.length).toBeGreaterThan(0);
  });

  it('usa el fallback cuando el navegador no soporta canvas', async () => {
    
    expect(typeof createImageBitmap).toBe('undefined');

    const result = await compressImage(pngFile());
    expect(result).toContain('data:image/png');
  });

  it('propaga el error si el archivo no se puede leer', async () => {
    const file = pngFile();

    vi.spyOn(FileReader.prototype, 'readAsDataURL').mockImplementation(function (
      this: FileReader,
    ) {
      this.onerror?.(new ProgressEvent('error') as ProgressEvent<FileReader>);
    });

    await expect(compressImage(file)).rejects.toBeTruthy();
  });
});
