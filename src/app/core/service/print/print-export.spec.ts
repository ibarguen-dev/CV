import { TestBed } from '@angular/core/testing';
import { PrintExport } from './print-export';

describe('PrintExport', () => {
  let service: PrintExport;

  beforeEach(() => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    service = TestBed.inject(PrintExport);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('abre el diálogo de impresión del navegador', () => {
    const printSpy = vi.spyOn(window, 'print').mockImplementation(() => undefined);

    service.print();

    expect(printSpy).toHaveBeenCalledTimes(1);
  });

  it('marca que está imprimiendo mientras dura el diálogo', () => {
    let isPrintingDuringCall = false;
    vi.spyOn(window, 'print').mockImplementation(() => {
      isPrintingDuringCall = service.isPrinting();
    });

    service.print();

    expect(isPrintingDuringCall).toBe(true);
    expect(service.isPrinting()).toBe(false);
  });

  it('no falla si el navegador no implementa print()', () => {
    const original = window.print;
    
    window.print = undefined;

    expect(() => service.print()).not.toThrow();
    expect(service.isPrinting()).toBe(false);

    window.print = original;
  });
});
