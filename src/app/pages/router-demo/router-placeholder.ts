import { Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-router-placeholder',
  imports: [TranslatePipe],
  templateUrl: './router-placeholder.html',
})
export class RouterPlaceholder {}
