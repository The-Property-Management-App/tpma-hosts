import { Component, effect, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatSelectModule } from '@angular/material/select';
import { MatToolbarModule } from '@angular/material/toolbar';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '@tpma/auth';
import { OrgThemeService } from '@tpma/ui';
import { FeatureFlagsService } from '@tpma/flags';

@Component({
  selector: 'tpma-root',
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatToolbarModule,
    MatButtonModule,
    MatSelectModule,
    MatChipsModule,
  ],
  templateUrl: './app.html',
})
export class App {
  protected readonly auth = inject(AuthService);
  protected readonly theme = inject(OrgThemeService);
  private readonly flags = inject(FeatureFlagsService);

  constructor() {
    effect(() => {
      const orgs = this.auth.user()?.orgs ?? [];
      this.theme.setOrg(orgs[0] ?? null);
    });
    effect(() => {
      this.flags.connectOrg(this.theme.activeOrg());
    });
  }
}
