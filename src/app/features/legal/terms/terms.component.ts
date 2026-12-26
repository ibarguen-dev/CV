import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Shell } from '../../../shared/components/shell/shell/shell';

@Component({
  selector: 'app-terms',
  standalone: true,
  imports: [CommonModule, Shell],
  templateUrl: `./terms.html`,
  styleUrls: [`./terms.css`]
})
export class TermsComponent {}