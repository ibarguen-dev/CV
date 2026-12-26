import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CvPreviewMidnight } from './cv-preview-midnight';

describe('CvPreviewMidnight', () => {
  let component: CvPreviewMidnight;
  let fixture: ComponentFixture<CvPreviewMidnight>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CvPreviewMidnight],
    }).compileComponents();

    fixture = TestBed.createComponent(CvPreviewMidnight);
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
