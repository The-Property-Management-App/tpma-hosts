import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { appRoutes } from './app.routes';
import {keycloakClaimsMapper, provideTpmaAuth, tpmaAuthInterceptor} from "@tpma/auth";
import { provideHttpClient, withInterceptors } from "@angular/common/http";

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(appRoutes),
    provideHttpClient(withInterceptors([tpmaAuthInterceptor()])),
    provideTpmaAuth({
      authority: 'http://localhost:8080/realms/tpma',
      postLoginPath: '/account',
      clientId: 'tpma-customer-host',
      mapper: keycloakClaimsMapper,
      secureRoutes: ['http://localhost:3000/'],
      graphqlUrl: 'http://localhost:3000/graphql'
    })
  ]
};
