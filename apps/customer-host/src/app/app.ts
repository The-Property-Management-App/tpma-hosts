import { Component, inject } from '@angular/core';
import { RouterModule } from '@angular/router';
import { AuthService } from "@tpma/auth";

@Component({
  imports: [RouterModule],
  selector: 'tpma-root',
  template: `
    @if (auth.user(); as u) {
      <span>{{ u.name ?? u.email }}</span>
      <button type="button" (click)="auth.logout()">Log out</button>
    } @else {
      <button type="button" (click)="auth.login()">Log in</button>
    }
    <router-outlet></router-outlet>
  `
})
export class App {
  protected title = 'customer-host';
  protected readonly auth = inject(AuthService)
}
