import { Route } from '@angular/router';
import { SignIn } from './sign-in/sign-in';
import { loadRemoteModule } from '@angular-architects/native-federation'
import { authGuard, roleGuard, entitlementGuard } from "@tpma/auth";

export const appRoutes: Route[] = [
  { path: 'sign-in', component: SignIn },
  { path: '', pathMatch: 'full', redirectTo: 'sign-in' },
  {
    path: 'ops',
    canActivate: [authGuard, entitlementGuard('payment:create')],
    loadChildren: () =>
      loadRemoteModule('property-ops', './Routes').then((m) => m.appRoutes),
  },
  { path: 'forbidden', loadComponent: () => import('./forbidden').then(m => m.Forbidden) },
];
