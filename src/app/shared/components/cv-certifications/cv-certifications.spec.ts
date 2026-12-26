import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CvCertifications } from './cv-certifications';

describe('CvCertifications', () => {
  let component: CvCertifications;
  let fixture: ComponentFixture<CvCertifications>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CvCertifications],
    }).compileComponents();

    fixture = TestBed.createComponent(CvCertifications);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('empieza con la sección desactivada y sin certificaciones', () => {
    const c = component as unknown as {
      isEnabled: () => boolean;
      items: () => unknown[];
    };
    expect(c.isEnabled()).toBe(false);
    expect(c.items()).toHaveLength(0);
  });

  it('no agrega una certificación sin nombre', () => {
    const c = component as unknown as {
      add: () => void;
      items: () => unknown[];
    };
    c.add();
    expect(c.items()).toHaveLength(0);
  });

  it('agrega una certificación con nombre y activa la sección', () => {
    const c = component as unknown as {
      update: (k: 'name', v: string) => void;
      add: () => void;
      items: () => unknown[];
      isEnabled: () => boolean;
    };
    c.update('name', 'AWS Certified Solutions Architect');
    c.add();
    expect(c.items()).toHaveLength(1);
    expect(c.isEnabled()).toBe(true);
  });
});
