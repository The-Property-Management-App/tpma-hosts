import { Route } from '@angular/router';
import { loadRemoteModule } from '@angular-architects/native-federation'
import { authGuard } from "@tpma/auth";

export const appRoutes: Route[] = [
  { path: '', pathMatch: 'full', redirectTo: 'catalog' },
  {
    path: 'catalog',
    loadChildren: () =>
      loadRemoteModule('property-catalog', './Routes').then((m) => m.appRoutes),
  },
  {
    path: 'account',
    canActivate: [authGuard],
    loadChildren: () =>
      loadRemoteModule('account-portal', './Routes').then((m) => m.appRoutes),
  },
  {
    path: 'book',
    loadChildren: () =>
      loadRemoteModule('short-term-booking', './Routes').then((m) => m.appRoutes),
  },
  { path: 'forbidden', loadComponent: () => import('./forbidden').then(m => m.Forbidden) },

];
