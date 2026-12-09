import { Route } from '@angular/router';
import { SignIn } from './sign-in/sign-in';
import { loadRemoteModule } from '@angular-architects/native-federation'

export const appRoutes: Route[] = [
  { path: 'sign-in', component: SignIn },
  { path: '', pathMatch: 'full', redirectTo: 'sign-in' },
  {
    path: 'catalog',
    loadChildren: () =>
      loadRemoteModule('property-catalog', './Routes').then((m) => m.appRoutes),
  }
];
