import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CvPreviewOcean } from './cv-preview-ocean';

describe('CvPreviewOcean', () => {
  let component: CvPreviewOcean;
  let fixture: ComponentFixture<CvPreviewOcean>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CvPreviewOcean],
    }).compileComponents();

    fixture = TestBed.createComponent(CvPreviewOcean);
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
