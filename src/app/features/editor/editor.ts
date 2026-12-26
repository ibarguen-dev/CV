import {
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  signal,
  viewChild,
  OnInit,
} from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import {
  AiAtsModal,
  CvEducation,
  CvExperience,
  CvImporterComponent,
  CvLanguages,
  CvPersonalInfo,
  CvPreview,
  CvPreviewAzure,
  CvPreviewBurgundy,
  CvPreviewClassic,
  CvPreviewCorporate,
  CvPreviewEditorial,
  CvPreviewForestal,
  CvPreviewGeometric,
  CvPreviewGolden,
  CvPreviewMidnight,
  CvPreviewMinimal,
  CvPreviewNordic,
  CvPreviewOcean,
  CvPreviewProfessional,
  CvPreviewTropical,
  CvProjects,
  CvReferences,
  CvCertifications,
  CvSkills,
  CvSummary,
  Shell,
} from '../../shared/components';
import { AiService, CvBuilder, CvStorage, PdfExportService, PrintExport } from '../../core/service';
import { CvTemplate } from '../../shared/model';
import { UiButton } from '../../shared/ui';


const AUTOSAVE_DELAY_MS = 600;


const VALID_TEMPLATES: CvTemplate[] = [
  'classic',
  'modern',
  'minimal',
  'professional',
  'geometric',
  'golden',
  'forest',
  'nordic',
  'editorial',
  'burgundy',
  'ocean',
  'azure',
  'midnight',
  'tropical',
  'corporate',
];


@Component({
  imports: [
    Shell,
    CvImporterComponent,
    CvPersonalInfo,
    CvSummary,
    CvEducation,
    CvExperience,
    CvProjects,
    CvLanguages,
    CvReferences,
    CvCertifications,
    CvSkills,
    CvPreview,
    CvPreviewClassic,
    CvPreviewMinimal,
    CvPreviewProfessional,
    CvPreviewGeometric,
    CvPreviewGolden,
    CvPreviewForestal,
    CvPreviewNordic,
    CvPreviewEditorial,
    CvPreviewBurgundy,
    CvPreviewOcean,
    CvPreviewAzure,
    CvPreviewMidnight,
    CvPreviewTropical,
    CvPreviewCorporate,
    AiAtsModal,
    UiButton,
  ],
  selector: 'app-editor',
  styleUrl: './editor.css',
  templateUrl: './editor.html',
})
export class Editor implements OnInit {
  private readonly cv = inject(CvBuilder);
  private readonly storage = inject(CvStorage);
  private readonly printer = inject(PrintExport);
  private readonly pdf = inject(PdfExportService);
  private readonly route = inject(ActivatedRoute);
  protected readonly ai = inject(AiService);

  protected readonly template = this.cv.template;
  protected readonly templates = this.cv.templates;

  
  protected readonly atsOpen = signal(false);

  
  protected readonly resumeText = computed(() => this.cv.toPlainText());

  
  protected readonly hasStoredCv = computed(() => this.storage.savedAt() !== null);

  
  protected readonly expiryDate = computed(() => {
    const expiresAt = this.storage.expiresAt();
    if (expiresAt === null) return null;
    return new Date(expiresAt).toLocaleDateString('es-ES', {
      day: 'numeric',
      month: 'long',
    });
  });

  
  protected readonly storageError = this.storage.storageError;

  protected readonly isPrinting = this.printer.isPrinting;

  
  protected readonly isExporting = signal(false);

  
  protected readonly exportError = signal<string | null>(null);

  protected readonly currentTemplateDescription = computed(() => {
    const meta = this.templates.find((t) => t.id === this.template());
    return meta?.description ?? '';
  });

  
  private readonly ready = signal(false);

  
  private lastSavedJson = '';

  
  protected readonly fitToPage = signal(true);

  
  protected readonly fitScale = signal(1);

  
  protected readonly slotHeight = signal<number | null>(null);

  private readonly previewBox = viewChild<ElementRef<HTMLElement>>('previewBox');
  private readonly previewSheet = viewChild<ElementRef<HTMLElement>>('previewSheet');

  protected sheetTransform(): string {
    return `scale(${this.fitScale()})`;
  }

  protected toggleFit(): void {
    this.fitToPage.update((v) => !v);
  }

  constructor() {
    effect((onCleanup) => {
      const box = this.previewBox();
      const sheet = this.previewSheet();
      if (!box || !sheet) return;

      
      const update = (): void => {
        if (!this.fitToPage()) {
          this.fitScale.set(1);
          this.slotHeight.set(null);
          return;
        }
        const available = box.nativeElement.clientHeight;
        const natural = sheet.nativeElement.scrollHeight;
        if (!available || !natural) return;
        const scale = Math.min(1, available / natural);
        this.fitScale.set(scale);
        this.slotHeight.set(Math.ceil(natural * scale));
      };

      const observer =
        typeof ResizeObserver !== 'undefined'
          ? new ResizeObserver(update)
          : null;
      observer?.observe(box.nativeElement);
      observer?.observe(sheet.nativeElement);
      update();
      onCleanup(() => observer?.disconnect());
    });

    effect((onCleanup) => {
      if (!this.ready()) return;

      const snapshot = this.cv.snapshot();
      const json = JSON.stringify(snapshot);
      if (json === this.lastSavedJson) return;

      const timer = setTimeout(() => {
        this.storage.write(snapshot);
        this.lastSavedJson = json;
      }, AUTOSAVE_DELAY_MS);

      
      onCleanup(() => clearTimeout(timer));
    });
  }

  ngOnInit(): void {
    const stored = this.storage.read();
    if (stored) {
      this.cv.hydrateFromStorage(stored);
    }

    
    
    
    this.lastSavedJson = JSON.stringify(this.cv.snapshot());

    
    
    
    const requested = this.route.snapshot.queryParamMap.get('template');
    if (requested && VALID_TEMPLATES.includes(requested as CvTemplate)) {
      this.cv.setTemplate(requested as CvTemplate);
    }

    this.ready.set(true);
  }

  
  
  

  
  clearCv(): void {
    const confirmed = confirm(
      '¿Borrar tu hoja de vida? Se eliminará de este navegador y no se podrá recuperar.',
    );
    if (!confirmed) return;

    this.storage.clear();
    this.cv.reset();
    this.lastSavedJson = JSON.stringify(this.cv.snapshot());
  }

  
  
  

  selectTemplate(template: CvTemplate): void {
    this.cv.setTemplate(template);
  }

  
  openAts(): void {
    this.atsOpen.set(true);
  }

  
  closeAts(): void {
    this.atsOpen.set(false);
  }

  
  printPreview(): void {
    this.printer.print();
  }

  
  async downloadPdf(mode: 'diseno' | 'texto' = 'diseno'): Promise<void> {
    this.exportError.set(null);
    this.isExporting.set(true);
    try {
      await this.pdf.download(this.cv.snapshot(), this.cv.template(), mode);
    } catch {
      this.exportError.set('No se pudo generar el PDF. Inténtalo de nuevo.');
    } finally {
      this.isExporting.set(false);
    }
  }

  
  loadDemo(): void {
    
    
    const template = this.cv.template();
    this.cv.reset();
    this.cv.hydrate({
      templateId: template,
      personalInfo: {
        firstName: 'María',
        lastName: 'García',
        profession: 'Desarrolladora Full Stack',
        email: 'maria.garcia@correo.com',
        phone: '+57 300 000 0000',
        city: 'Bogotá',
        country: 'Colombia',
        linkedin: 'linkedin.com/in/maria-garcia',
        portfolio: 'maria-garcia.dev',
        summary:
          'Ingeniera de software con 5 años de experiencia en aplicaciones web con Angular y NestJS.',
      },
      summary:
        'Ingeniera de software con 5 años de experiencia en aplicaciones web con Angular y NestJS.',
      experiences: [
        {
          id: this.cv.newId(),
          company: 'Acme S.A.',
          position: 'Full Stack Developer',
          location: 'Bogotá',
          startDate: '2022-03',
          endDate: null,
          isCurrentRole: true,
          description:
            'Liderazgo técnico de un equipo de 4 personas. Stack: Angular, NestJS, PostgreSQL.',
        },
        {
          id: this.cv.newId(),
          company: 'Globant',
          position: 'Frontend Developer',
          location: 'Remoto',
          startDate: '2020-01',
          endDate: '2022-02',
          isCurrentRole: false,
          description: 'Migración de monolito legacy a micro-frontends en Angular.',
        },
      ],
      education: [
        {
          id: this.cv.newId(),
          institution: 'Universidad Nacional',
          degree: 'Ingeniería de Sistemas',
          field: 'Computación',
          location: 'Bogotá',
          startDate: '2016-01',
          endDate: '2020-12',
          isCurrent: false,
          description: 'Tesis en optimización de consultas SQL.',
        },
      ],
      skills: [
        {
          id: this.cv.newId(),
          name: 'Angular',
          level: 'expert',
          category: 'Frontend',
        },
        {
          id: this.cv.newId(),
          name: 'TypeScript',
          level: 'expert',
          category: 'Lenguajes',
        },
        {
          id: this.cv.newId(),
          name: 'NestJS',
          level: 'advanced',
          category: 'Backend',
        },
      ],
      languages: [
        { id: this.cv.newId(), name: 'Español', level: 'Nativo' },
        { id: this.cv.newId(), name: 'Inglés', level: 'B2' },
      ],
      projects: [
        {
          id: this.cv.newId(),
          name: 'Open Source Resume Builder',
          description: 'Editor de CV en Angular + NestJS.',
          url: 'https://example.dev',
          github: 'github.com/maria-garcia/cv-builder',
          technologies: ['Angular', 'NestJS', 'PostgreSQL', 'Tailwind'],
          startDate: '2024-01',
          endDate: null,
        },
      ],
      references: [
        {
          id: this.cv.newId(),
          name: 'Carlos Ramírez',
          position: 'Engineering Manager',
          company: 'Acme S.A.',
          relationship: 'Jefe directo durante 3 años',
          email: 'carlos.ramirez@acme.com',
          phone: '+57 301 111 2233',
        },
        {
          id: this.cv.newId(),
          name: 'Laura Méndez',
          position: 'Lead Frontend',
          company: 'Globant',
          relationship: 'Colega de equipo',
          email: 'laura.mendez@globant.com',
          phone: '',
        },
      ],
      certifications: [
        {
          id: this.cv.newId(),
          name: 'AWS Certified Solutions Architect',
          issuer: 'Amazon Web Services',
          date: '2023-05',
          credentialId: 'AWS-9921-XY',
          url: 'verify.example.com/maria',
        },
        {
          id: this.cv.newId(),
          name: 'Professional Scrum Master I',
          issuer: 'Scrum.org',
          date: '2022-11',
          credentialId: '',
          url: '',
        },
      ],
    });
  }
}
