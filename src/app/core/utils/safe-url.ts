const SAFE_PROTOCOLS = new Set<string>(['http:', 'https:', 'mailto:']);

export function isSafeHttpUrl(value: unknown): value is string {
  if (typeof value !== 'string' || value.length === 0) return false;
  const trimmed = value.trim();
  if (/^(javascript|data|vbscript|file|intent|blob):/i.test(trimmed)) return false;
  try {
    const url = new URL(trimmed, window.location.origin);
    return SAFE_PROTOCOLS.has(url.protocol);
  } catch {
    return false;
  }
}

export function safeUrl(value: unknown, fallback = '#'): string {
  return isSafeHttpUrl(value) ? value : fallback;
}


const SAFE_IMAGE_DATA_URL = /^data:image\/(png|jpeg|jpg|gif|webp);base64,/i;


export function safeImageUrl(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return SAFE_IMAGE_DATA_URL.test(trimmed) ? trimmed : null;
}
