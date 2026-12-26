import { TestBed } from '@angular/core/testing';
import { CV_STORAGE_KEY, CV_TTL_MS, CvStorage } from './cv-storage';
import { StoredCv } from '../../../shared/model';


type StorageBody = Omit<StoredCv, 'version' | 'savedAt'>;


function payload(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    version: 1,
    savedAt: Date.now(),
    templateId: 'modern',
    personalInfo: {
      firstName: 'Ana',
      lastName: 'Pérez',
      profession: 'Diseñadora',
      email: '',
      phone: '',
      city: '',
      country: '',
    },
    summary: 'Resumen',
    experiences: [],
    education: [],
    skills: [],
    languages: [],
    projects: [],
    ...overrides,
  };
}


function body(): StorageBody {
  const { version, savedAt, ...rest } = payload() as unknown as StoredCv;
  void version;
  void savedAt;
  return rest;
}

describe('CvStorage', () => {
  let service: CvStorage;

  beforeEach(() => {
    localStorage.clear();
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    service = TestBed.inject(CvStorage);
  });

  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  
  
  

  it('devuelve null si no hay nada guardado', () => {
    expect(service.read()).toBeNull();
    expect(service.savedAt()).toBeNull();
    expect(service.expiresAt()).toBeNull();
  });

  it('guarda y recupera el CV', () => {
    service.write(body());

    const stored = service.read();
    expect(stored).toBeTruthy();
    expect(stored?.personalInfo.firstName).toBe('Ana');
    expect(stored?.summary).toBe('Resumen');
    expect(stored?.version).toBe(1);
  });

  it('escribe en la clave esperada', () => {
    service.write(body());
    expect(localStorage.getItem(CV_STORAGE_KEY)).toBeTruthy();
  });

  it('renueva el plazo con cada escritura', () => {
    service.write(body());
    const first = service.savedAt();

    service.write(body());
    expect(service.savedAt()).toBeGreaterThanOrEqual(first ?? 0);
  });

  it('expone la fecha de expiración a 3 días del último guardado', () => {
    service.write(body());

    const savedAt = service.savedAt() as number;
    expect(service.expiresAt()).toBe(savedAt + CV_TTL_MS);
    expect(CV_TTL_MS).toBe(3 * 24 * 60 * 60 * 1000);
  });

  it('clear() borra el CV del almacenamiento', () => {
    service.write(body());
    service.clear();

    expect(localStorage.getItem(CV_STORAGE_KEY)).toBeNull();
    expect(service.read()).toBeNull();
    expect(service.savedAt()).toBeNull();
  });

  
  
  

  it('descarta y purga los datos caducados', () => {
    localStorage.setItem(
      CV_STORAGE_KEY,
      JSON.stringify(payload({ savedAt: Date.now() - CV_TTL_MS - 1000 })),
    );

    expect(service.read()).toBeNull();
    expect(localStorage.getItem(CV_STORAGE_KEY)).toBeNull();
  });

  it('conserva los datos que aún no han caducado', () => {
    localStorage.setItem(
      CV_STORAGE_KEY,
      JSON.stringify(payload({ savedAt: Date.now() - CV_TTL_MS + 60_000 })),
    );

    expect(service.read()).toBeTruthy();
  });

  it('descarta y purga un JSON corrupto', () => {
    localStorage.setItem(CV_STORAGE_KEY, '{ esto no es json');

    expect(service.read()).toBeNull();
    expect(localStorage.getItem(CV_STORAGE_KEY)).toBeNull();
  });

  it('acepta un CV guardado antes de que existieran las secciones opcionales nuevas', () => {
    
    
    
    const { references, certifications, ...sinOpcionales } = payload() as unknown as StoredCv;
    void references;
    void certifications;
    localStorage.setItem(CV_STORAGE_KEY, JSON.stringify(sinOpcionales));

    const stored = service.read();
    expect(stored).toBeTruthy();
    expect(stored?.references).toBeUndefined();
    expect(stored?.certifications).toBeUndefined();
  });

  it('descarta los datos de otra versión del esquema', () => {
    localStorage.setItem(CV_STORAGE_KEY, JSON.stringify(payload({ version: 99 })));

    expect(service.read()).toBeNull();
    expect(localStorage.getItem(CV_STORAGE_KEY)).toBeNull();
  });

  it('descarta los datos con la forma incorrecta', () => {
    localStorage.setItem(CV_STORAGE_KEY, JSON.stringify({ version: 1, savedAt: Date.now() }));

    expect(service.read()).toBeNull();
  });

  
  
  

  it('informa cuando el almacenamiento está lleno', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      const err = new Error('cuota');
      err.name = 'QuotaExceededError';
      throw err;
    });

    service.write(body());

    expect(service.storageError()).toContain('almacenamiento del navegador está lleno');
  });

  it('informa cuando el navegador bloquea el almacenamiento', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      const err = new Error('bloqueado');
      err.name = 'SecurityError';
      throw err;
    });

    service.write(body());

    expect(service.storageError()).toContain('modo privado');
  });

  it('limpia el error anterior cuando un guardado posterior funciona', () => {
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      const err = new Error('cuota');
      err.name = 'QuotaExceededError';
      throw err;
    });
    service.write(body());
    expect(service.storageError()).not.toBeNull();

    spy.mockRestore();
    service.write(body());
    expect(service.storageError()).toBeNull();
  });

  it('no falla si el navegador no permite leer', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('bloqueado');
    });

    expect(service.read()).toBeNull();
  });
});
