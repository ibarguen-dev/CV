import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CvPreviewClassic } from './cv-preview-classic';

describe('CvPreviewClassic', () => {
  let component: CvPreviewClassic;
  let fixture: ComponentFixture<CvPreviewClassic>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CvPreviewClassic],
    }).compileComponents();

    fixture = TestBed.createComponent(CvPreviewClassic);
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