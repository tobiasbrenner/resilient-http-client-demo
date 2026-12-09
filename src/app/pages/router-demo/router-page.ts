import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { PRODUCTS } from '../../backend/mock-routes';

@Component({
  selector: 'app-router-page',
  imports: [TranslatePipe, RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './router-page.html',
})
export class RouterPage {
  protected readonly products = PRODUCTS;
}
