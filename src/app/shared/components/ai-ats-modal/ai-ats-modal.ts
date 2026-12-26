import { Component, HostListener, inject, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AiService } from '../../../core/service/ai/ai';
import { AtsScore } from '../../model';
import { UiButton } from '../../ui';
import { UiCard } from '../../ui/ui-card/ui-card';


@Component({
  imports: [FormsModule, UiButton, UiCard],
  selector: 'app-ai-ats-modal',
  styleUrl: './ai-ats-modal.css',
  templateUrl: './ai-ats-modal.html',
})
export class AiAtsModal {
  protected readonly ai = inject(AiService);

  readonly open = input(false);
  
  readonly resumeText = input('');
  readonly closed = output<void>();

  protected readonly jobDescription = signal('');
  protected readonly report = signal<AtsScore | null>(null);
  protected readonly error = signal<string | null>(null);
  protected readonly busy = signal(false);
  protected readonly copied = signal(false);
  
  protected readonly variant = signal(0);

  
  private requestSeq = 0;

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.open()) this.close();
  }

  
  
  

  protected async analyze(): Promise<void> {
    if (this.busy()) return;

    const seq = ++this.requestSeq;
    this.error.set(null);
    this.report.set(null);
    this.busy.set(true);

    try {
      const response = await this.ai.analyzeAts(
        {
          resumeText: this.resumeText(),
          jobDescription: this.jobDescription(),
        },
        this.variant(),
      );

      
      if (seq !== this.requestSeq) return;

      if (!response.success || !response.ats) {
        this.error.set(response.error ?? 'No se pudo completar el análisis.');
        return;
      }
      this.report.set(response.ats);
    } finally {
      if (seq === this.requestSeq) this.busy.set(false);
    }
  }

  protected async regenerate(): Promise<void> {
    this.variant.update((v) => v + 1);
    await this.analyze();
  }

  
  protected async copyReport(): Promise<void> {
    const report = this.report();
    if (!report) return;

    const text = [
      `Análisis ATS — puntuación global ${report.overall}/100`,
      `Formato: ${report.formatScore}/100 · Contenido: ${report.contentScore}/100`,
      report.keywords.length ? `\nPalabras clave encontradas:\n- ${report.keywords.join('\n- ')}` : '',
      report.missingKeywords.length
        ? `\nPalabras clave faltantes:\n- ${report.missingKeywords.join('\n- ')}`
        : '',
      report.suggestions.length ? `\nSugerencias:\n- ${report.suggestions.join('\n- ')}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    try {
      await navigator.clipboard.writeText(text);
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 2000);
    } catch {
      
      this.copied.set(false);
    }
  }

  protected close(): void {
    this.closed.emit();
  }

  
  
  

  
  protected scoreClass(score: number): string {
    if (score >= 80) return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (score >= 60) return 'bg-amber-50 text-amber-700 border-amber-200';
    return 'bg-red-50 text-red-700 border-red-200';
  }
}
