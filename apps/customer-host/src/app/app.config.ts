import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { keycloakClaimsMapper, provideTpmaAuth, tpmaAuthInterceptor } from '@tpma/auth';
import { TPMA_API_CONFIG } from '@tpma/api-client';
import { environment } from '../environments/environment';
import { appRoutes } from './app.routes';

const apiOrigin = new URL(environment.api.graphqlUrl).origin;

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(appRoutes),
    provideHttpClient(withInterceptors([tpmaAuthInterceptor()])),
    { provide: TPMA_API_CONFIG, useValue: environment.api },
    provideTpmaAuth({
      authority: environment.auth.authority,
      postLoginPath: '/account',
      clientId: 'tpma-customer-host',
      mapper: keycloakClaimsMapper,
      secureRoutes: [`${apiOrigin}/`],
      graphqlUrl: environment.api.graphqlUrl,
    }),
  ],
};
