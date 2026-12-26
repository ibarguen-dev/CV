import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CvPreviewCorporate } from './cv-preview-corporate';

describe('CvPreviewCorporate', () => {
  let component: CvPreviewCorporate;
  let fixture: ComponentFixture<CvPreviewCorporate>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CvPreviewCorporate],
    }).compileComponents();

    fixture = TestBed.createComponent(CvPreviewCorporate);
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
