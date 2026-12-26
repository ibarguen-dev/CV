import { Component, input } from '@angular/core';
@Component({
  imports: [],
  selector: 'app-ui-card',
  styleUrl: './ui-card.css',
  templateUrl: './ui-card.html',
})
export class UiCard {
  header = input<boolean>(false);
  footer = input<boolean>(false);
  hoverable = input<boolean>(false);
}
