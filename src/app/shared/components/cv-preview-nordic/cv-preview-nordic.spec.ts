import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CvPreviewNordic } from './cv-preview-nordic';

describe('CvPreviewNordic', () => {
  let component: CvPreviewNordic;
  let fixture: ComponentFixture<CvPreviewNordic>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CvPreviewNordic],
    }).compileComponents();

    fixture = TestBed.createComponent(CvPreviewNordic);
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
