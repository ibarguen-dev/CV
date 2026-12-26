import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CvPreviewGeometric } from './cv-preview-geometric';

describe('CvPreviewGeometric', () => {
  let component: CvPreviewGeometric;
  let fixture: ComponentFixture<CvPreviewGeometric>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CvPreviewGeometric],
    }).compileComponents();

    fixture = TestBed.createComponent(CvPreviewGeometric);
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