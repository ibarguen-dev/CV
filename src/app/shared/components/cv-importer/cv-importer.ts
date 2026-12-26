import { Component, computed, inject, signal } from '@angular/core';
import { AiService } from '../../../core/service/ai/ai';
import {
  CvImporter,
  ImportAnalysis,
  ImportPlanItem,
  ImportResult,
} from '../../../core/service/import/cv-importer.service';
import { UiButton } from '../../ui';


type ImporterStatus = 'idle' | 'reading' | 'analyzing' | 'ai' | 'ready' | 'applied';


@Component({
  imports: [UiButton],
  selector: 'app-cv-importer',
  styleUrl: './cv-importer.css',
  templateUrl: './cv-importer.html',
})
export class CvImporterComponent {
  private readonly importer = inject(CvImporter);
  protected readonly ai = inject(AiService);

  protected readonly open = signal(false);
  protected readonly status = signal<ImporterStatus>('idle');
  protected readonly error = signal<string | null>(null);
  protected readonly analysis = signal<ImportAnalysis | null>(null);
  protected readonly plan = signal<ImportPlanItem[]>([]);
  protected readonly result = signal<ImportResult | null>(null);
  protected readonly dragging = signal(false);

  protected readonly isBusy = computed(() =>
    ['reading', 'analyzing', 'ai'].includes(this.status()),
  );
  protected readonly fillItems = computed(() =>
    this.plan().filter((item) => item.action === 'fill'),
  );
  protected readonly keepItems = computed(() =>
    this.plan().filter((item) => item.action === 'keep'),
  );
  protected readonly canApply = computed(
    () => this.fillItems().length > 0 && !this.isBusy() && this.status() !== 'applied',
  );

  protected readonly isDownloading = computed(() => this.ai.availability() === 'downloading');
  protected readonly downloadPercent = computed(() => {
    const value = this.ai.downloadProgress();
    return value === null ? 0 : Math.round(value * 100);
  });

  
  
  

  
  toggle(): void {
    const next = !this.open();
    this.open.set(next);
    if (!next) this.reset();
  }

  
  onFile(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    
    input.value = '';
    if (file) void this.process(file);
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.dragging.set(true);
  }

  onDragLeave(): void {
    this.dragging.set(false);
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.dragging.set(false);
    const file = event.dataTransfer?.files?.[0];
    if (file) void this.process(file);
  }

  
  protected async enableAi(): Promise<void> {
    await this.ai.enableModel();
    const message = this.ai.error();
    if (message) this.error.set(message);
  }

  
  protected async improveWithAi(): Promise<void> {
    const current = this.analysis();
    if (!current) return;

    this.error.set(null);
    this.status.set('ai');

    const response = await this.ai.extractCv({ resumeText: current.text });
    if (!response.success || !response.parsedCv) {
      this.error.set(response.error ?? 'La IA local no pudo interpretar la hoja de vida.');
      this.status.set('ready');
      return;
    }

    this.analysis.set({ ...current, parsed: response.parsedCv });
    this.plan.set(this.importer.plan(response.parsedCv));
    this.status.set('ready');
  }

  
  protected apply(): void {
    const current = this.analysis();
    if (!current) return;
    this.result.set(this.importer.apply(current.parsed));
    this.status.set('applied');
  }

  
  protected reset(): void {
    this.status.set('idle');
    this.error.set(null);
    this.analysis.set(null);
    this.plan.set([]);
    this.result.set(null);
    this.dragging.set(false);
  }

  
  
  

  
  private async process(file: File): Promise<void> {
    this.error.set(null);
    this.result.set(null);
    this.plan.set([]);
    this.analysis.set(null);
    this.status.set('reading');

    try {
      const analysis = await this.importer.analyze(file);
      this.status.set('analyzing');
      this.analysis.set(analysis);
      this.plan.set(this.importer.plan(analysis.parsed));
      this.status.set('ready');
    } catch (err) {
      this.error.set(toMessage(err));
      this.status.set('idle');
    }
  }
}


function toMessage(err: unknown): string {
  if (err instanceof Error && err.message) return err.message;
  return 'No se pudo leer el archivo.';
}
