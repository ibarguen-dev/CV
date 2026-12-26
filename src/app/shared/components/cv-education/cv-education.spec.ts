import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CvEducation } from './cv-education';

describe('CvEducation', () => {
  let component: CvEducation;
  let fixture: ComponentFixture<CvEducation>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CvEducation],
    }).compileComponents();

    fixture = TestBed.createComponent(CvEducation);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});