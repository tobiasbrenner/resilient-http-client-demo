import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-error-panel',
  templateUrl: './error-panel.html',
})
export class ErrorPanel {
  public readonly title = input.required<string>();
  public readonly message = input.required<string>();
  public readonly retryLabel = input<string>();
  public readonly retry = output<void>();
}
