import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CvPreviewAzure } from './cv-preview-azure';

describe('CvPreviewAzure', () => {
  let component: CvPreviewAzure;
  let fixture: ComponentFixture<CvPreviewAzure>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CvPreviewAzure],
    }).compileComponents();

    fixture = TestBed.createComponent(CvPreviewAzure);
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
