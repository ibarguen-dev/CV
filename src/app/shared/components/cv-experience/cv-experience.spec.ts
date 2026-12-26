import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CvBuilder } from '../../../core/service';
import { CvExperience } from './cv-experience';

describe('CvExperience', () => {
  let component: CvExperience;
  let fixture: ComponentFixture<CvExperience>;
  let cv: CvBuilder;

  beforeEach(async () => {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [CvExperience],
    }).compileComponents();

    fixture = TestBed.createComponent(CvExperience);
    component = fixture.componentInstance;
    cv = TestBed.inject(CvBuilder);
    cv.reset();
    await fixture.whenStable();
  });

  afterEach(() => cv.reset());

  
  function flush(): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, 0));
  }

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('applySuggestion solo reemplaza la descripción', async () => {
    component.update('company', 'Acme');
    component.update('position', 'Frontend Dev');
    component.applySuggestion({ kind: 'text', text: 'Lideré un equipo de 4 personas.' });
    fixture.detectChanges();
    await flush();

    const textarea = fixture.nativeElement.querySelector('textarea') as HTMLTextAreaElement;
    expect(textarea.value).toBe('Lideré un equipo de 4 personas.');

    
    const inputs = Array.from(
      fixture.nativeElement.querySelectorAll('input[type="text"]'),
    ) as HTMLInputElement[];
    expect(inputs[0].value).toBe('Acme');
    expect(inputs[1].value).toBe('Frontend Dev');
  });

  it('applySuggestion no agrega la experiencia al store', () => {
    component.update('company', 'Acme');
    component.update('position', 'Frontend Dev');
    component.applySuggestion({ kind: 'text', text: 'Lideré un equipo.' });

    expect(cv.experiences().length).toBe(0);
  });

  it('ignora las sugerencias que no son de texto', async () => {
    component.update('company', 'Acme');
    component.update('position', 'Frontend Dev');
    component.applySuggestion({ kind: 'skills', skills: [] });
    fixture.detectChanges();
    await flush();

    const textarea = fixture.nativeElement.querySelector('textarea') as HTMLTextAreaElement;
    expect(textarea.value).toBe('');
  });
});
