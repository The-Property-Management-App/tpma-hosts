import { Component, inject, effect, computed } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from "@tpma/auth";
import { OrgThemeService, TpmaBadge, TpmaButton } from '@tpma/ui';
import { FeatureFlagsService } from '@tpma/flags';

const ORG_LABELS: Record<string, string> = {
  'havenwood': 'Havenwood',
  'palmetto-pearl': 'Palmetto & Pearl',
};

@Component({
  imports: [RouterLink, RouterLinkActive, RouterOutlet, TpmaBadge, TpmaButton],
  selector: 'tpma-root',
  templateUrl: './app.html'
})
export class App {
  protected readonly auth = inject(AuthService);
  protected readonly theme = inject(OrgThemeService);
  private readonly flags = inject(FeatureFlagsService);
  protected readonly availableOrgs = computed(() => this.auth.user()?.orgs ?? []);
  constructor() {
    effect(() => {
      const orgs = this.availableOrgs();
      const current = this.theme.activeOrg();
      if (orgs.length === 0) return;
      if (!current || !orgs.includes(current)) {
        this.theme.setOrg(orgs[0]);
      }
    });
    effect(() => {
      this.flags.connectOrg(this.theme.activeOrg());
    });
  }
  protected orgLabel(slug: string): string {
    return ORG_LABELS[slug] ?? slug;
  }
  protected switchOrg(org: string): void {
    this.theme.setOrg(org);
  }
}
