import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CvPreviewMinimal } from './cv-preview-minimal';

describe('CvPreviewMinimal', () => {
  let component: CvPreviewMinimal;
  let fixture: ComponentFixture<CvPreviewMinimal>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CvPreviewMinimal],
    }).compileComponents();

    fixture = TestBed.createComponent(CvPreviewMinimal);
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