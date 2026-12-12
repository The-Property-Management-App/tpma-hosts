import { Route } from '@angular/router';
import { loadRemoteModule } from '@angular-architects/native-federation'
import { authGuard } from "@tpma/auth";

export const appRoutes: Route[] = [
  { path: '', pathMatch: 'full', redirectTo: 'ops' },
  {
    path: 'ops',
    canActivate: [authGuard],
    loadChildren: () =>
      loadRemoteModule('property-ops', './Routes').then((m) => m.appRoutes),
  },
  { path: 'forbidden', loadComponent: () => import('./forbidden').then(m => m.Forbidden) },
];
