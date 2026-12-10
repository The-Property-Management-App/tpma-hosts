import {Component, inject} from '@angular/core';
import { RouterModule } from '@angular/router';
import { AuthService } from "@tpma/auth";
import { MatButton } from "@angular/material/button";

@Component({
  imports: [RouterModule, MatButton],
  selector: 'tpma-root',
  template: `
    @if (auth.user(); as u) {
      <span>{{ u.name ?? u.email }}</span>
      <button type="button" (click)="auth.logout()">Log out</button>
    } @else {
      <button mat-flat-button type="button" (click)="auth.login()">Log in</button>
    }
    <router-outlet></router-outlet>
  `
})
export class App {
  protected title = 'admin-host';
  protected readonly auth = inject(AuthService)
}
