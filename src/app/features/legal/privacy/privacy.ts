import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Shell } from '../../../shared/components/shell/shell/shell';

@Component({
  selector: 'app-privacy',
  standalone: true,
  imports: [CommonModule, Shell],
  templateUrl: './privacy.html',
  styleUrls: ['./privacy.css']
})
export class Privacy {}