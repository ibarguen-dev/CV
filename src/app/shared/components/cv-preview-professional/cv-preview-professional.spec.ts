import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CvPreviewProfessional } from './cv-preview-professional';

describe('CvPreviewProfessional', () => {
  let component: CvPreviewProfessional;
  let fixture: ComponentFixture<CvPreviewProfessional>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CvPreviewProfessional],
    }).compileComponents();

    fixture = TestBed.createComponent(CvPreviewProfessional);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show placeholder name when no info is filled', () => {
    expect((component as unknown as { fullName: () => string }).fullName()).toBe('Tu nombre');
  });
});