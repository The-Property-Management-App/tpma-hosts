import { Route } from '@angular/router';
import { SignIn } from './sign-in/sign-in';

export const appRoutes: Route[] = [
  { path: 'sign-in', component: SignIn },
  { path: '', pathMatch: 'full', redirectTo: 'sign-in' },
];
