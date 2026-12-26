import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CvPreviewBurgundy } from './cv-preview-burgundy';

describe('CvPreviewBurgundy', () => {
  let component: CvPreviewBurgundy;
  let fixture: ComponentFixture<CvPreviewBurgundy>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CvPreviewBurgundy],
    }).compileComponents();

    fixture = TestBed.createComponent(CvPreviewBurgundy);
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
