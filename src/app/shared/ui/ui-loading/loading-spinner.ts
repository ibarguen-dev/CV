import { Component, input } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-ui-loading',
  styleUrl: './loading-spinner.css',
  templateUrl: './loading-spinner.html',
})
export class LoadingSpinner {
  size = input<'sm' | 'md' | 'lg'>('md');
  text = input<string>('');

  containerClass(): string {
    return this.text() ? '' : 'h-32';
  }
}
