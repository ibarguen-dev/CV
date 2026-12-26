import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CvPreviewTropical } from './cv-preview-tropical';

describe('CvPreviewTropical', () => {
  let component: CvPreviewTropical;
  let fixture: ComponentFixture<CvPreviewTropical>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CvPreviewTropical],
    }).compileComponents();

    fixture = TestBed.createComponent(CvPreviewTropical);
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
