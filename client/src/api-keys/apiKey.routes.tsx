import {guardedRoutes} from '../core/routing/route.utils';
import {ApiKeysPage} from './ApiKeysPage';

const baseUrl = `/api-keys`;

export const apiKeyRoutes = (isLoggedIn: boolean) => [
    ...guardedRoutes('ApiKeyRoute-1', baseUrl, isLoggedIn, ApiKeysPage),
];
