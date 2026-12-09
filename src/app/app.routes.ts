import { httpResource } from '@angular/common/http';
import { computed } from '@angular/core';
import { nonBlocking, Routes } from '@angular/router';
import { resilienceContext } from 'resilient-http-client';
import { Product } from './api/models';
import { RouteProduct } from './pages/router-demo/route-product';
import { RouteProductError } from './pages/router-demo/route-product-error';
import { RouterPage } from './pages/router-demo/router-page';
import { RouterPlaceholder } from './pages/router-demo/router-placeholder';
import { ScenariosPage } from './pages/scenarios/scenarios-page';
import { SignalsPage } from './pages/signals/signals-page';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'scenarios' },
  { path: 'scenarios', component: ScenariosPage, title: 'Scenarios' },
  { path: 'signals', component: SignalsPage, title: 'Signals & boundaries' },
  {
    path: 'router',
    component: RouterPage,
    title: 'Router',
    children: [
      { path: '', component: RouterPlaceholder },
      {
        path: 'products/:id',
        component: RouteProduct,
        errorComponent: RouteProductError,
        resources: (context) => {
          const id = computed(() => context.params()['id']);
          const product = nonBlocking(
            httpResource<Product>(() => ({
              url: `/api/products/${id()}?source=router`,
              context: resilienceContext<Product>('ROUTE_PRODUCT'),
            })),
          );

          return { product };
        },
      },
    ],
  },
  { path: '**', redirectTo: 'scenarios' },
];
