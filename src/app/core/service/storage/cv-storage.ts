import { Injectable, computed, signal } from '@angular/core';
import { StoredCv } from '../../../shared/model';


export const CV_STORAGE_KEY = 'hermes-cv-v1';


export const CV_TTL_MS = 3 * 24 * 60 * 60 * 1000;


const SCHEMA_VERSION = 1;


@Injectable({ providedIn: 'root' })
export class CvStorage {
  private readonly _savedAt = signal<number | null>(null);
  private readonly _storageError = signal<string | null>(null);

  
  readonly savedAt = this._savedAt.asReadonly();

  
  readonly expiresAt = computed(() => {
    const savedAt = this._savedAt();
    return savedAt === null ? null : savedAt + CV_TTL_MS;
  });

  
  readonly storageError = this._storageError.asReadonly();

  
  read(): StoredCv | null {
    const raw = this.readRaw();
    if (raw === null) {
      this._savedAt.set(null);
      return null;
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      
      this.clear();
      return null;
    }

    if (!this.isValid(parsed)) {
      
      this.clear();
      return null;
    }

    const stored = parsed as StoredCv;
    if (Date.now() - stored.savedAt > CV_TTL_MS) {
      
      this.clear();
      return null;
    }

    this._savedAt.set(stored.savedAt);
    return stored;
  }

  
  write(data: Omit<StoredCv, 'version' | 'savedAt'>): void {
    const payload: StoredCv = {
      ...data,
      version: SCHEMA_VERSION,
      savedAt: Date.now(),
    };

    try {
      localStorage.setItem(CV_STORAGE_KEY, JSON.stringify(payload));
      this._savedAt.set(payload.savedAt);
      this._storageError.set(null);
    } catch (err) {
      this._storageError.set(this.describeError(err));
    }
  }

  
  clear(): void {
    try {
      localStorage.removeItem(CV_STORAGE_KEY);
    } catch {
      
    }
    this._savedAt.set(null);
    this._storageError.set(null);
  }

  
  
  

  private readRaw(): string | null {
    try {
      if (typeof localStorage === 'undefined') return null;
      return localStorage.getItem(CV_STORAGE_KEY);
    } catch {
      return null;
    }
  }

  
  private isValid(value: unknown): value is StoredCv {
    if (!value || typeof value !== 'object') return false;
    const v = value as Partial<StoredCv>;
    return (
      v.version === SCHEMA_VERSION &&
      typeof v.savedAt === 'number' &&
      Number.isFinite(v.savedAt) &&
      !!v.personalInfo &&
      typeof v.personalInfo === 'object' &&
      Array.isArray(v.experiences) &&
      Array.isArray(v.education) &&
      Array.isArray(v.skills) &&
      Array.isArray(v.languages) &&
      Array.isArray(v.projects)
    );
  }

  private describeError(err: unknown): string {
    const name = String((err as { name?: unknown })?.name ?? '');
    if (name === 'QuotaExceededError' || name === 'NS_ERROR_DOM_QUOTA_REACHED') {
      return 'No se pudo guardar: el almacenamiento del navegador está lleno. Borra la foto de perfil o libera espacio y vuelve a intentarlo.';
    }
    if (name === 'SecurityError') {
      return 'El navegador bloqueó el almacenamiento local (normal en modo privado). Tu CV no se guardará al salir de esta pestaña.';
    }
    return 'No se pudo guardar tu CV en este navegador.';
  }
}
