import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CvPreviewForestal } from './cv-preview-forest';

describe('CvPreviewForestal', () => {
  let component: CvPreviewForestal;
  let fixture: ComponentFixture<CvPreviewForestal>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CvPreviewForestal],
    }).compileComponents();

    fixture = TestBed.createComponent(CvPreviewForestal);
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
