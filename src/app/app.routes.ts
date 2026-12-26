import { Routes } from '@angular/router';


export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/landing/landing').then((m) => m.Landing),
  },
  {
    path: 'templates',
    loadComponent: () => import('./features/templates/templates').then((m) => m.Templates),
  },
  {
    path: 'cv',
    loadComponent: () => import('./features/editor/editor').then((m) => m.Editor),
  },
  {
    path: 'terminos-y-condiciones',
    loadComponent: () =>
      import('./features/legal/terms/terms.component').then((m) => m.TermsComponent),
  },
  {
    path: 'politica-de-privacidad',
    loadComponent: () =>
      import('./features/legal/privacy/privacy').then((m) => m.Privacy),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
