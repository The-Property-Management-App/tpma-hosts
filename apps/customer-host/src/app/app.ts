import { Component, inject } from '@angular/core';
import { RouterModule } from '@angular/router';
import { AuthService } from "@tpma/auth";

@Component({
  imports: [RouterModule],
  selector: 'tpma-root',
  template: `
    <nav class="flex gap-4">
      @if (auth.user(); as u) {
        <span>{{ u.name ?? u.email }}</span>
        <button type="button" (click)="auth.logout()">Log out</button>
      } @else {
        <button type="button" (click)="auth.login()">Log in</button>
      }
      <a routerLink="/catalog">Catalog</a>
      @if (auth.hasEntitlement('lease:read')) {
        <a routerLink="/catalog/lease">Lease</a>
      }
      @if (auth.hasEntitlement('statement:read')) {
        <a routerLink="/catalog/statements">Statements</a>
      }
    </nav>
  `
})
export class App {
  protected title = 'customer-host';
  protected readonly auth = inject(AuthService)
}
