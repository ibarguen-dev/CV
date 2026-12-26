import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CvPreviewEditorial } from './cv-preview-editorial';

describe('CvPreviewEditorial', () => {
  let component: CvPreviewEditorial;
  let fixture: ComponentFixture<CvPreviewEditorial>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CvPreviewEditorial],
    }).compileComponents();

    fixture = TestBed.createComponent(CvPreviewEditorial);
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
