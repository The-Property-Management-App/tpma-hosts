import { Component, inject, effect } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from "@tpma/auth";
import { OrgThemeService, TpmaBadge, TpmaButton } from '@tpma/ui';
import { FeatureFlagsService } from '@tpma/flags';

@Component({
  imports: [RouterLink, RouterLinkActive, RouterOutlet, TpmaBadge, TpmaButton],
  selector: 'tpma-root',
  template: `
    <div class="min-h-screen" style="background: var(--tpma-surface-muted); color: var(--tpma-text)">
      <header class="border-b" style="background: var(--tpma-surface); border-color: var(--tpma-border)">
        <div class="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between gap-6">
          <div class="flex items-center gap-6">
            <a routerLink="/catalog" class="text-lg font-semibold no-underline" style="color: var(--tpma-primary)">
              TPMA
            </a>
            @if (theme.activeOrg(); as org) {
              <tpma-badge variant="primary">{{ org }}</tpma-badge>
            }
            <nav class="flex items-center gap-4 text-sm font-medium">
              <a routerLink="/catalog" routerLinkActive="underline">Catalog</a>
              @if (auth.hasEntitlement('lease:read')) {
                <a routerLink="/catalog/lease" routerLinkActive="underline">Lease</a>
              }
              @if (auth.hasEntitlement('reservation:read')) {
                <a routerLink="/catalog/stays" routerLinkActive="font-semibold underline">My Stays</a>
              }
              @if (auth.hasEntitlement('statement:read')) {
                <a routerLink="/catalog/statements" routerLinkActive="underline">Statements</a>
              }
            </nav>
          </div>

          <div class="flex items-center gap-3">
            @if (auth.user(); as u) {
              <span class="text-sm" style="color: var(--tpma-text-muted)">{{ u.name ?? u.email }}</span>
              <button tpmaButton variant="secondary" type="button" (click)="auth.logout()">Log out</button>
            } @else {
              <button tpmaButton variant="primary" type="button" (click)="auth.login()">Log in</button>
            }
          </div>
        </div>
      </header>

      <main class="max-w-6xl mx-auto px-6 py-8">
        <router-outlet />
      </main>
    </div>
  `
})
export class App {
  protected readonly auth = inject(AuthService);
  protected readonly theme = inject(OrgThemeService);
  private readonly flags = inject(FeatureFlagsService);

  constructor() {
    effect(() => {
      const org = this.auth.user()?.orgs?.[0] ?? null;
      this.theme.setOrg(org);
    });
    effect(() => {
      this.flags.connectOrg(this.theme.activeOrg());
    });
  }
}
