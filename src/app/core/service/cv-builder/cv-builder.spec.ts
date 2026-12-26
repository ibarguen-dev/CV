import { TestBed } from '@angular/core/testing';
import { CvBuilder } from './cv-builder';

describe('CvBuilder', () => {
  let service: CvBuilder;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CvBuilder);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should start with empty collections', () => {
    expect(service.educations()).toEqual([]);
    expect(service.experiences()).toEqual([]);
    expect(service.skills()).toEqual([]);
    expect(service.languages()).toEqual([]);
    expect(service.projects()).toEqual([]);
    expect(service.references()).toEqual([]);
    expect(service.certifications()).toEqual([]);
  });

  it('should add a skill and expose it via the signal', () => {
    service.addSkill({ id: '1', name: 'Angular', level: 'advanced' });
    expect(service.skills().length).toBe(1);
    expect(service.skills()[0].name).toBe('Angular');
  });

  it('should remove a skill by id', () => {
    service.addSkill({ id: '1', name: 'Angular', level: 'advanced' });
    service.addSkill({ id: '2', name: 'RxJS', level: 'intermediate' });
    service.removeSkill('1');
    expect(service.skills().length).toBe(1);
    expect(service.skills()[0].id).toBe('2');
  });

  it('should start with all optional sections disabled', () => {
    expect(service.enabledSections()).toEqual({
      projects: false,
      skills: false,
      languages: false,
      references: false,
      certifications: false,
    });
  });

  it('should auto-enable skills when the first skill is added', () => {
    expect(service.enabledSections().skills).toBe(false);
    service.addSkill({ id: '1', name: 'Angular', level: 'advanced' });
    expect(service.enabledSections().skills).toBe(true);
  });

  it('should auto-enable projects and languages the same way', () => {
    service.addProject({
      id: '1',
      name: 'X',
      description: '',
      startDate: '',
      endDate: null,
      technologies: [],
    });
    service.addLanguage({ id: '1', name: 'EN', level: 'B2' });
    expect(service.enabledSections().projects).toBe(true);
    expect(service.enabledSections().languages).toBe(true);
  });

  it('should toggle optional sections', () => {
    service.toggleSection('skills');
    expect(service.enabledSections().skills).toBe(true);
    service.toggleSection('skills');
    expect(service.enabledSections().skills).toBe(false);
  });

  it('should reset all optional sections back to disabled', () => {
    service.addSkill({ id: '1', name: 'Angular', level: 'advanced' });
    service.addLanguage({ id: '1', name: 'EN', level: 'B2' });
    service.reset();
    expect(service.enabledSections()).toEqual({
      projects: false,
      skills: false,
      languages: false,
      references: false,
      certifications: false,
    });
  });

  it('should auto-enable references when the first one is added', () => {
    service.addReference({
      id: '1',
      name: 'Ana Torres',
      position: 'Directora',
      company: 'Acme',
      relationship: 'Jefe directo',
      email: 'ana@acme.com',
      phone: '',
    });
    expect(service.references().length).toBe(1);
    expect(service.enabledSections().references).toBe(true);
  });

  it('should auto-enable certifications when the first one is added', () => {
    service.addCertification({
      id: '1',
      name: 'AWS Certified Solutions Architect',
      issuer: 'Amazon Web Services',
      date: '2023-05',
      credentialId: '',
      url: '',
    });
    expect(service.certifications().length).toBe(1);
    expect(service.enabledSections().certifications).toBe(true);
  });
});