import { isSafeHttpUrl, safeImageUrl, safeUrl } from './safe-url';

describe('safe-url', () => {
  describe('isSafeHttpUrl', () => {
    it('acepta URLs http, https y mailto', () => {
      expect(isSafeHttpUrl('https://example.com/imagen.jpg')).toBe(true);
      expect(isSafeHttpUrl('http://ejemplo.com')).toBe(true);
      expect(isSafeHttpUrl('mailto:ana@ejemplo.com')).toBe(true);
    });

    it('acepta rutas relativas (resuelven contra el origen de la app)', () => {
      expect(isSafeHttpUrl('/uploads/foto.png')).toBe(true);
    });

    it('rechaza esquemas ejecutables o peligrosos', () => {
      const dangerous = [
        'javascript:alert(1)',
        'JavaScript:alert(1)',
        'data:text/html;base64,PHNjcmlwdD5hbGVydCgxKTwvc2NyaXB0Pg==',
        'vbscript:msgbox(1)',
        'file:///etc/passwd',
        'blob:https://ejemplo.com/abc',
        'intent://ejemplo.com#Intent;scheme=https;end',
      ];

      for (const value of dangerous) {
        expect(isSafeHttpUrl(value)).toBe(false);
      }
    });

    it('rechaza valores que no son strings o están vacíos', () => {
      expect(isSafeHttpUrl('')).toBe(false);
      expect(isSafeHttpUrl(null)).toBe(false);
      expect(isSafeHttpUrl(undefined)).toBe(false);
      expect(isSafeHttpUrl(42)).toBe(false);
      expect(isSafeHttpUrl({})).toBe(false);
    });
  });

  describe('safeUrl', () => {
    it('devuelve la URL cuando es segura', () => {
      expect(safeUrl('https://ejemplo.com')).toBe('https://ejemplo.com');
    });

    it('devuelve el fallback cuando no lo es', () => {
      expect(safeUrl('javascript:alert(1)')).toBe('#');
      expect(safeUrl('javascript:alert(1)', '')).toBe('');
      expect(safeUrl(undefined)).toBe('#');
    });
  });

  describe('safeImageUrl', () => {
    it('devuelve la data URL cuando es una imagen embebida válida', () => {
      expect(safeImageUrl('data:image/jpeg;base64,/9j/4AAQ')).toBe(
        'data:image/jpeg;base64,/9j/4AAQ',
      );
      expect(safeImageUrl('data:image/png;base64,iVBORw0KGgo=')).toBe(
        'data:image/png;base64,iVBORw0KGgo=',
      );
    });

    it('rechaza URLs remotas: la foto nunca se pide a un servidor externo', () => {
      
      
      
      
      expect(safeImageUrl('https://res.cloudinary.com/imagen.jpg')).toBeNull();
      expect(safeImageUrl('https://example.com/imagen.jpg')).toBeNull();
      expect(safeImageUrl('http://example.com/imagen.jpg')).toBeNull();
      expect(safeImageUrl('/uploads/foto.png')).toBeNull();
    });

    it('devuelve null (no un placeholder) cuando no lo es', () => {
      
      expect(safeImageUrl('javascript:alert(1)')).toBeNull();
      expect(safeImageUrl('data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=')).toBeNull();
      expect(safeImageUrl(undefined)).toBeNull();
      expect(safeImageUrl('')).toBeNull();
    });
  });
});
