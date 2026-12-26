import { Component, computed, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CvBuilder } from '../../../core/service';
import { AiApplied, ImproveSummaryData } from '../../model';
import { AiAssistant } from '../ai-assistant/ai-assistant';


@Component({
  imports: [FormsModule, AiAssistant],
  selector: 'app-cv-summary',
  styleUrl: './cv-summary.css',
  templateUrl: './cv-summary.html',
})
export class CvSummary {
  private readonly cv = inject(CvBuilder);

  protected readonly summary = this.cv.summary;
  protected readonly isComplete = computed(() => this.cv.completedSections().summary);

  
  protected readonly aiRequest = computed<ImproveSummaryData>(() => ({
    currentSummary: this.summary(),
    profession: this.cv.personalInfo().profession,
  }));

  
  update(value: string): void {
    this.cv.setSummary(value);
  }

  
  applySuggestion(suggestion: AiApplied): void {
    if (suggestion.kind !== 'text') return;
    this.cv.setSummary(suggestion.text);
  }
}
