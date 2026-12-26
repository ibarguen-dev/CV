import { readFileAsDataUrl } from './image-validator';


const DEFAULT_MAX_SIZE = 400;


const DEFAULT_QUALITY = 0.82;


export async function compressImage(
  file: File,
  maxSize: number = DEFAULT_MAX_SIZE,
  quality: number = DEFAULT_QUALITY,
): Promise<string> {
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });

    const longestSide = Math.max(bitmap.width, bitmap.height);
    const scale = longestSide > maxSize ? maxSize / longestSide : 1;
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Contexto 2D no disponible');

    
    
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close?.();

    return canvas.toDataURL('image/jpeg', quality);
  } catch {
    
    return readFileAsDataUrl(file);
  }
}
