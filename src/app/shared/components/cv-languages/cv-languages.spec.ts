import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CvLanguages } from './cv-languages';

describe('CvLanguages', () => {
  let component: CvLanguages;
  let fixture: ComponentFixture<CvLanguages>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CvLanguages],
    }).compileComponents();

    fixture = TestBed.createComponent(CvLanguages);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});