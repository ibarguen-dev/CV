import { Component, input } from '@angular/core';
type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';
@Component({
  imports: [],
  selector: 'app-ui-button',
  styleUrl: './ui-button.css',
  templateUrl: './ui-button.html',
})
export class UiButton {
  variant = input<ButtonVariant>('primary');
  size = input<ButtonSize>('md');
  disabled = input(false);
  type = input<'button' | 'submit' | 'reset'>('button');
  
  title = input('');
  
  fullWidth = input(false);

  getClasses(): string {
    const base =
      'inline-flex items-center justify-center font-medium rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed';
    const variants: Record<ButtonVariant, string> = {
      primary: 'bg-primary-600 text-white hover:bg-primary-700 focus:ring-primary-500',
      secondary: 'bg-slate-200 text-slate-900 hover:bg-slate-300 focus:ring-slate-500',
      outline: 'border-2 border-slate-300 text-slate-700 hover:bg-slate-100 focus:ring-slate-500',
      ghost: 'text-slate-700 hover:bg-slate-100 focus:ring-slate-500',
      danger: 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500',
    };
    const sizes: Record<ButtonSize, string> = {
      sm: 'px-3 py-1.5 text-sm',
      md: 'px-4 py-2 text-base',
      lg: 'px-6 py-3 text-lg',
    };
    const width = this.fullWidth() ? ' w-full' : '';
    return `${base} ${variants[this.variant()]} ${sizes[this.size()]}${width}`;
  }
}
