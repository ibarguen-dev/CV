import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CvBuilder } from '../../../core/service';
import { CvSkills } from './cv-skills';

describe('CvSkills', () => {
  let component: CvSkills;
  let fixture: ComponentFixture<CvSkills>;
  let cv: CvBuilder;

  beforeEach(async () => {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [CvSkills],
    }).compileComponents();

    fixture = TestBed.createComponent(CvSkills);
    component = fixture.componentInstance;
    cv = TestBed.inject(CvBuilder);
    cv.reset();
    await fixture.whenStable();
  });

  afterEach(() => cv.reset());

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('applySuggestion agrega las habilidades marcadas al store', () => {
    component.applySuggestion({
      kind: 'skills',
      skills: [
        { name: 'Angular', level: 'expert', category: 'Frontend' },
        { name: 'NestJS', level: 'advanced', category: 'Backend' },
      ],
    });
    fixture.detectChanges();

    expect(cv.skills().length).toBe(2);
    expect(cv.skills()[0].name).toBe('Angular');
    expect(cv.skills()[0].level).toBe('expert');
    expect(cv.skills()[0].category).toBe('Frontend');
    expect(cv.skills()[1].name).toBe('NestJS');
  });

  it('applySuggestion activa la sección de habilidades', () => {
    expect(cv.enabledSections().skills).toBe(false);

    component.applySuggestion({
      kind: 'skills',
      skills: [{ name: 'Angular', level: 'expert' }],
    });

    expect(cv.enabledSections().skills).toBe(true);
  });

  it('genera ids únicos para las habilidades sugeridas', () => {
    component.applySuggestion({
      kind: 'skills',
      skills: [
        { name: 'Angular', level: 'expert' },
        { name: 'NestJS', level: 'advanced' },
      ],
    });

    const ids = cv.skills().map((s) => s.id);
    expect(ids).toHaveLength(2);
    expect(new Set(ids).size).toBe(2);
  });

  it('ignora las sugerencias que no son de habilidades', () => {
    component.applySuggestion({ kind: 'text', text: 'Angular' });

    expect(cv.skills().length).toBe(0);
  });
});
