import { TpmaApiConfig } from '@tpma/api-client';

export const environment: {
  api: TpmaApiConfig;
  auth: { authority: string };
} = {
  api: {
    graphqlUrl: 'http://localhost:3000/graphql',
    imageBaseUrl: 'http://localhost:3000/images',
  },
  auth: {
    authority: 'http://localhost:8080/realms/tpma',
  },
};
