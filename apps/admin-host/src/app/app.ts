import {Component, inject} from '@angular/core';
import { RouterModule } from '@angular/router';
import { AuthService } from "@tpma/auth";
import { MatButton } from "@angular/material/button";

@Component({
  imports: [RouterModule, MatButton],
  selector: 'tpma-root',
  template: `
    <nav class="flex gap-4">
      @if (auth.user(); as u) {
        <span>{{ u.name ?? u.email }}</span>
        <button type="button" (click)="auth.logout()">Log out</button>
      } @else {
        <button mat-flat-button type="button" (click)="auth.login()">Log in</button>
      }
      @if (auth.hasEntitlement('property:read')) {
        <a routerLink="/ops">Ops</a>
      }
      @if (auth.hasEntitlement('maintenance:update')) {
        <a routerLink="/ops/maintenance">Maintenance</a>
      }
      @if (auth.hasEntitlement('reports:read')) {
        <a routerLink="/ops/reports">Reports</a>
      }
    </nav>
  `
})
export class App {
  protected title = 'admin-host';
  protected readonly auth = inject(AuthService)
}
