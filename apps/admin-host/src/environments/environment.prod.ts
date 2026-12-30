import { TpmaApiConfig } from '@tpma/api-client';

export const environment: {
  api: TpmaApiConfig;
  auth: { authority: string };
} = {
  api: {
    graphqlUrl: 'https://tpma-api-d70da2dceeb2.herokuapp.com/graphql',
    imageBaseUrl: 'https://tpma-api-d70da2dceeb2.herokuapp.com/images',
  },
  auth: {
    authority: 'https://auth.tpma.bravoechoweb.com/realms/tpma',
  },
};
