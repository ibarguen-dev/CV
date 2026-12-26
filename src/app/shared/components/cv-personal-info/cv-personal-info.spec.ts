import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CvBuilder } from '../../../core/service';
import { CvPersonalInfo } from './cv-personal-info';

describe('CvPersonalInfo', () => {
  let component: CvPersonalInfo;
  let fixture: ComponentFixture<CvPersonalInfo>;
  let cv: CvBuilder;

  beforeEach(async () => {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [CvPersonalInfo],
    }).compileComponents();

    fixture = TestBed.createComponent(CvPersonalInfo);
    component = fixture.componentInstance;
    cv = TestBed.inject(CvBuilder);
    cv.reset();
    await fixture.whenStable();
  });

  afterEach(() => cv.reset());

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('update() escribe en el store (guardado automático)', () => {
    component.update('firstName', 'Ana');

    expect(cv.personalInfo().firstName).toBe('Ana');
  });

  it('update() no borra los demás campos', () => {
    component.update('firstName', 'Ana');
    component.update('city', 'Bogotá');

    expect(cv.personalInfo().firstName).toBe('Ana');
    expect(cv.personalInfo().city).toBe('Bogotá');
  });

  it('removeImage() quita la foto del store', () => {
    component.update('profileImage', 'data:image/jpeg;base64,AAAA');
    expect(cv.personalInfo().profileImage).toBe('data:image/jpeg;base64,AAAA');

    component.removeImage();

    expect(cv.personalInfo().profileImage).toBeUndefined();
  });
});
