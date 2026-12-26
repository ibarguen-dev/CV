import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CvReferences } from './cv-references';

describe('CvReferences', () => {
  let component: CvReferences;
  let fixture: ComponentFixture<CvReferences>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CvReferences],
    }).compileComponents();

    fixture = TestBed.createComponent(CvReferences);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('empieza con la sección desactivada y sin referencias', () => {
    const c = component as unknown as {
      isEnabled: () => boolean;
      items: () => unknown[];
    };
    expect(c.isEnabled()).toBe(false);
    expect(c.items()).toHaveLength(0);
  });

  it('no agrega una referencia sin nombre', () => {
    const c = component as unknown as {
      add: () => void;
      items: () => unknown[];
    };
    c.add();
    expect(c.items()).toHaveLength(0);
  });

  it('agrega una referencia con nombre y activa la sección', () => {
    const c = component as unknown as {
      update: (k: 'name', v: string) => void;
      add: () => void;
      items: () => unknown[];
      isEnabled: () => boolean;
    };
    c.update('name', 'Ana Torres');
    c.add();
    expect(c.items()).toHaveLength(1);
    expect(c.isEnabled()).toBe(true);
  });
});
