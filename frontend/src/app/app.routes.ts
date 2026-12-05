
import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'find-journey',
    pathMatch: 'full'
  },
  {
    path: 'find-journey',
    loadComponent: () =>
      import('./pages/find-journey/find-journey')
        .then(m => m.FindJourney)
  },
  {
    path: 'offer-journey',
    loadComponent: () =>
      import('./pages/offer-journey/offer-journey')
        .then(m => m.OfferJourney)
  },
  {
    path: '**',
    redirectTo: 'find-journey'
  }
];
