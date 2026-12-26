import { Injectable, signal } from '@angular/core';


@Injectable({ providedIn: 'root' })
export class PrintExport {
  
  readonly isPrinting = signal(false);

  print(): void {
    if (typeof window === 'undefined' || typeof window.print !== 'function') return;

    this.isPrinting.set(true);
    try {
      window.print();
    } finally {
      this.isPrinting.set(false);
    }
  }
}
