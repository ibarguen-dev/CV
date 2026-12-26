import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CvBuilder } from '../../core/service';
import { CV_TEMPLATE_ACCENTS, CvTemplate, CvTemplateMeta } from '../../shared/model';


@Component({
  imports: [RouterLink],
  selector: 'app-landing',
  styleUrl: './landing.css',
  templateUrl: './landing.html',
})
export class Landing {
  private readonly cv = inject(CvBuilder);
  private readonly router = inject(Router);

  protected readonly templates: ReadonlyArray<CvTemplateMeta> = this.cv.templates;
  protected readonly query = signal('');

  
  protected readonly featured: ReadonlyArray<CvTemplateMeta> = [
    'golden',
    'forest',
    'editorial',
    'ocean',
    'midnight',
  ]
    .map((id) => this.templates.find((t) => t.id === id))
    .filter((t): t is CvTemplateMeta => !!t);

  
  protected accentFor(id: CvTemplate): string {
    return CV_TEMPLATE_ACCENTS[id];
  }

  protected onQuery(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  
  protected search(event: Event): void {
    event.preventDefault();
    const q = this.query().trim();
    this.router.navigate(['/templates'], { queryParams: q ? { q } : {} });
  }

  
  protected useTemplate(id: CvTemplate): void {
    this.router.navigate(['/cv'], { queryParams: { template: id } });
  }
}
