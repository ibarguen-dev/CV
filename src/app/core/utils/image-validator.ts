const MAGIC: Record<string, readonly number[]> = {
  'image/png': [0x89, 0x50, 0x4e, 0x47],
  'image/jpeg': [0xff, 0xd8, 0xff],
  'image/gif': [0x47, 0x49, 0x46, 0x38],
  'image/webp': [0x52, 0x49, 0x46, 0x46],
};

const ALLOWED_TYPES = Object.keys(MAGIC);

export async function validateImageFile(
  file: File,
  maxBytes: number,
): Promise<string | null> {
  if (!file.type.startsWith('image/')) {
    return 'El archivo debe ser una imagen.';
  }
  if (file.type === 'image/svg+xml') {
    return 'SVG no permitido. Usa PNG, JPEG, GIF o WebP.';
  }
  if (!ALLOWED_TYPES.includes(file.type)) {
    return 'Tipo de imagen no soportado. Usa PNG, JPEG, GIF o WebP.';
  }
  if (file.size > maxBytes) {
    return `La imagen supera el máximo (${Math.round(maxBytes / 1024)} KB).`;
  }

  let head: Uint8Array;
  try {
    head = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  } catch {
    return 'No se pudo leer el archivo.';
  }

  const sig = MAGIC[file.type];
  const ok = sig.every((b, i) => head[i] === b);
  if (file.type === 'image/webp') {
    const webp =
      head[8] === 0x57 &&
      head[9] === 0x45 &&
      head[10] === 0x42 &&
      head[11] === 0x50;
    if (!ok || !webp) return 'El archivo no es un WebP válido.';
  } else if (!ok) {
    return 'El archivo no coincide con su extensión.';
  }
  return null;
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(reader.error ?? new Error('FileReader error'));
    reader.readAsDataURL(file);
  });
}
