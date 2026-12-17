import { Component, inject, effect } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from "@tpma/auth";
import { OrgThemeService, TpmaButton } from '@tpma/ui';
import { FeatureFlagsService } from '@tpma/flags';

@Component({
  imports: [RouterLink, RouterLinkActive, RouterOutlet, TpmaButton],
  selector: 'tpma-root',
  templateUrl: './app.html'
})
export class App {
  protected readonly auth = inject(AuthService);
  protected readonly theme = inject(OrgThemeService);
  private readonly flags = inject(FeatureFlagsService);
  constructor() {

    effect(() => {
      this.flags.connectOrg(this.theme.activeOrg());
    });
  }
}
