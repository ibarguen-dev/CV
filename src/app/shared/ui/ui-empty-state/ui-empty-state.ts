import { Component, input } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-ui-empty-state',
  styleUrl: './ui-empty-state.css',
  templateUrl: './ui-empty-state.html',
})
export class UiEmptyState {
  title = input<string>('No hay elementos');
  description = input<string>('Aún no hay elementos para mostrar.');
}
