import { Component, input } from '@angular/core';
type BadgeVariant = 'default' | 'success' | 'warning' | 'error' | 'info';
@Component({
  imports: [],
  selector: 'app-ui-badge',
  styleUrl: './ui-badge.css',
  templateUrl: './ui-badge.html',
})
export class UiBadge {
  variant = input<BadgeVariant>('default');

  getClasses(): string {
    const base = 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium';
    const variants: Record<BadgeVariant, string> = {
      default: 'bg-slate-100 text-slate-800',
      success: 'bg-green-100 text-green-800',
      warning: 'bg-yellow-100 text-yellow-800',
      error: 'bg-red-100 text-red-800',
      info: 'bg-primary-100 text-primary-800',
    };
    return `${base} ${variants[this.variant()]}`;
  }
}
