import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CvPreviewGolden } from './cv-preview-golden';

describe('CvPreviewGolden', () => {
  let component: CvPreviewGolden;
  let fixture: ComponentFixture<CvPreviewGolden>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CvPreviewGolden],
    }).compileComponents();

    fixture = TestBed.createComponent(CvPreviewGolden);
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
