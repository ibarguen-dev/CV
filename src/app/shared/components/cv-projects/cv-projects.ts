import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CvBuilder } from '../../../core/service';
import { UiButton } from '../../ui';
import { Project } from '../../model';

@Component({
  imports: [FormsModule, UiButton],
  selector: 'app-cv-projects',
  styleUrl: './cv-projects.css',
  templateUrl: './cv-projects.html',
})
export class CvProjects {
  private readonly cv = inject(CvBuilder);

  protected readonly items = this.cv.projects;
  protected readonly isEnabled = computed(() => this.cv.enabledSections().projects);

  protected readonly draft = signal<Project>(this.empty());
  protected readonly techInput = signal<string>('');

  private empty(): Project {
    return {
      id: '',
      name: '',
      description: '',
      url: '',
      startDate: '',
      endDate: null,
      technologies: [],
    };
  }

  toggle(): void {
    this.cv.toggleSection('projects');
  }

  update<K extends keyof Project>(key: K, value: Project[K]): void {
    this.draft.update((d) => ({ ...d, [key]: value }));
  }

  addTech(): void {
    const value = this.techInput().trim();
    if (!value) return;
    this.draft.update((d) => ({
      ...d,
      technologies: [...d.technologies, value],
    }));
    this.techInput.set('');
  }

  removeTech(index: number): void {
    this.draft.update((d) => ({
      ...d,
      technologies: d.technologies.filter((_, i) => i !== index),
    }));
  }

  add(): void {
    const d = this.draft();
    if (!d.name.trim()) return;
    this.cv.addProject({ ...d, id: this.cv.newId() });
    this.draft.set(this.empty());
    this.techInput.set('');
  }

  remove(id: string): void {
    this.cv.removeProject(id);
  }
}