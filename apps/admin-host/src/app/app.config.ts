import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { appRoutes } from './app.routes';
import { provideTpmaAuth, keycloakClaimsMapper } from '@tpma/auth'

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(appRoutes),
    provideTpmaAuth({
      authority: 'http://localhost:8080/realms/tpma',
      clientId: 'tpma-admin-host',
      mapper: keycloakClaimsMapper,
    }),
  ]
};
