import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CvPreview } from './cv-preview';

describe('CvPreview', () => {
  let component: CvPreview;
  let fixture: ComponentFixture<CvPreview>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CvPreview],
    }).compileComponents();

    fixture = TestBed.createComponent(CvPreview);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show placeholder name when no info is filled', () => {
    expect((component as unknown as { fullName: () => string }).fullName()).toBe('Tu nombre');
  });

  it('should report empty state when nothing is filled', () => {
    expect((component as unknown as { isEmpty: () => boolean }).isEmpty()).toBe(true);
  });
});