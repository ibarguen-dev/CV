import { Component, computed, effect, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { convertToParamMap } from '@angular/router';
import { Shell } from '../../shared/components/shell/shell/shell';
import { UiButton } from '../../shared/ui';
import { CvBuilder } from '../../core/service';
import { CV_TEMPLATE_ACCENTS, CvTemplate, CvTemplateMeta } from '../../shared/model';


@Component({
  imports: [Shell, UiButton, RouterLink],
  selector: 'app-templates',
  styleUrl: './templates.css',
  templateUrl: './templates.html',
})
export class Templates implements OnInit {
  private readonly cv = inject(CvBuilder);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  protected readonly templates: ReadonlyArray<CvTemplateMeta> = this.cv.templates;
  protected readonly selected = signal<CvTemplate | null>(null);

  
  protected readonly query = signal('');
  
  protected readonly activeTag = signal<string | null>(null);

  
  protected readonly tags: readonly string[] = [
    ...new Set(this.templates.flatMap((t) => t.tags)),
  ];

  
  protected readonly filtered = computed(() => {
    const q = this.query().trim().toLowerCase();
    const tag = this.activeTag();
    return this.templates.filter((t) => {
      const matchesTag = !tag || t.tags.includes(tag);
      const matchesQuery =
        !q ||
        [t.label, t.description, ...t.tags].some((field) =>
          field.toLowerCase().includes(q),
        );
      return matchesTag && matchesQuery;
    });
  });

  
  private readonly queryParams = toSignal(this.route.queryParamMap, {
    initialValue: convertToParamMap({}),
  });

  constructor() {
    
    effect(() => {
      const params = this.queryParams();
      this.query.set(params.get('q') ?? '');
      this.activeTag.set(params.get('tag'));
    });
  }

  ngOnInit(): void {
    this.selected.set(this.cv.template());
  }

  selectTemplate(id: CvTemplate): void {
    this.selected.set(id);
  }

  
  useTemplate(id: CvTemplate): void {
    this.router.navigate(['/cv'], { queryParams: { template: id } });
  }

  
  accentFor(id: CvTemplate): string {
    return CV_TEMPLATE_ACCENTS[id];
  }

  protected onQuery(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  
  protected toggleTag(tag: string): void {
    const next = this.activeTag() === tag ? null : tag;
    this.activeTag.set(next);
    this.syncUrl(next);
  }

  
  protected selectAll(): void {
    this.activeTag.set(null);
    this.syncUrl(null);
  }

  
  protected clearFilters(): void {
    this.query.set('');
    this.activeTag.set(null);
    this.syncUrl(null);
  }

  
  private syncUrl(tag: string | null): void {
    const q = this.query().trim();
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { q: q || null, tag },
      replaceUrl: true,
    });
  }

  
  protected chipClass(active: boolean): string {
    return active
      ? 'bg-primary-600 text-white hover:bg-primary-700'
      : 'bg-slate-100 text-slate-600 hover:bg-slate-200';
  }
}
