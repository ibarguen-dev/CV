import { Component, computed, effect, inject, input, output, signal } from '@angular/core';
import { AiService } from '../../../core/service/ai/ai';
import {
  AiApplied,
  AIFeature,
  AiSuggestResponse,
  ImproveExperienceData,
  ImproveSummaryData,
  SuggestSkillsData,
  SuggestedSkill,
} from '../../model';
import { UiButton } from '../../ui';


type AiRequestData = ImproveSummaryData | ImproveExperienceData | SuggestSkillsData;


@Component({
  imports: [UiButton],
  selector: 'app-ai-assistant',
  styleUrl: './ai-assistant.css',
  templateUrl: './ai-assistant.html',
})
export class AiAssistant {
  protected readonly ai = inject(AiService);

  readonly feature = input.required<AIFeature>();
  readonly request = input.required<AiRequestData>();
  readonly buttonLabel = input('Mejorar con IA');
  
  readonly originalText = input('');
  readonly disabled = input(false);

  
  readonly applied = output<AiApplied>();

  protected readonly panelOpen = signal(false);
  protected readonly result = signal<AiSuggestResponse | null>(null);
  protected readonly error = signal<string | null>(null);
  
  protected readonly selectedNames = signal<string[]>([]);
  
  protected readonly variant = signal(0);

  
  private requestSeq = 0;

  
  protected readonly busy = computed(
    () => this.ai.isBusy() && this.ai.currentFeature() === this.feature(),
  );

  protected readonly isDownloading = computed(() => this.ai.availability() === 'downloading');

  protected readonly downloadPercent = computed(() => {
    const value = this.ai.downloadProgress();
    return value === null ? 0 : Math.round(value * 100);
  });

  protected readonly skills = computed<SuggestedSkill[]>(
    () => this.result()?.suggestedSkills ?? [],
  );

  protected readonly selectedSkills = computed<SuggestedSkill[]>(() => {
    const names = this.selectedNames();
    return this.skills().filter((s) => names.includes(s.name));
  });

  constructor() {
    
    
    effect(() => {
      const active = this.ai.currentFeature();
      if (active && active !== this.feature()) {
        this.panelOpen.set(false);
        this.result.set(null);
        this.error.set(null);
        this.selectedNames.set([]);
      }
    });
  }

  
  
  

  
  protected async enable(): Promise<void> {
    await this.ai.enableModel();
    const message = this.ai.error();
    if (message) {
      
      
      this.error.set(message);
      this.panelOpen.set(true);
    }
  }

  
  protected async run(): Promise<void> {
    const seq = ++this.requestSeq;

    this.error.set(null);
    this.result.set(null);
    this.panelOpen.set(true);

    const feature = this.feature();
    const request = this.request();
    const variant = this.variant();

    let response: AiSuggestResponse;
    switch (feature) {
      case 'improve-summary':
        response = await this.ai.improveSummary(request as ImproveSummaryData, variant);
        break;
      case 'improve-experience':
        response = await this.ai.improveExperience(request as ImproveExperienceData, variant);
        break;
      case 'suggest-skills':
        response = await this.ai.suggestSkills(request as SuggestSkillsData, variant);
        break;
      default:
        return;
    }

    
    if (seq !== this.requestSeq) return;

    if (!response.success) {
      this.error.set(response.error ?? 'No se pudo completar la sugerencia de IA.');
      return;
    }

    this.result.set(response);
    if (feature === 'suggest-skills') {
      
      this.selectedNames.set((response.suggestedSkills ?? []).map((s) => s.name));
    }
  }

  
  protected async regenerate(): Promise<void> {
    this.variant.update((v) => v + 1);
    await this.run();
  }

  
  protected apply(): void {
    const response = this.result();
    if (!response) return;

    if (this.feature() === 'suggest-skills') {
      const skills = this.selectedSkills();
      if (!skills.length) return;
      this.applied.emit({ kind: 'skills', skills });
    } else {
      if (!response.improved) return;
      this.applied.emit({ kind: 'text', text: response.improved });
    }
    this.close();
  }

  
  protected discard(): void {
    this.close();
  }

  protected cancel(): void {
    this.ai.cancel();
  }

  protected clearError(): void {
    this.error.set(null);
  }

  protected isSelected(name: string): boolean {
    return this.selectedNames().includes(name);
  }

  protected toggleSkill(name: string): void {
    this.selectedNames.update((names) =>
      names.includes(name) ? names.filter((n) => n !== name) : [...names, name],
    );
  }

  private close(): void {
    this.panelOpen.set(false);
    this.result.set(null);
    this.error.set(null);
    this.selectedNames.set([]);
  }
}
