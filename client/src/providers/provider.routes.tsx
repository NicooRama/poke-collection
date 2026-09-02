import {guardedRoutes} from '../core/routing/route.utils';
import {ProvidersPage} from './ProvidersPage';

const baseUrl = `/proveedores`;

export const providerRoutes = (isLoggedIn: boolean) => [
    ...guardedRoutes('providerRoute-1', baseUrl, isLoggedIn, ProvidersPage),
    ...guardedRoutes('providerRoute-2', `${baseUrl}/nuevo`, isLoggedIn, ProvidersPage, {formView: true}),
    ...guardedRoutes('providerRoute-3', `${baseUrl}/:id`, isLoggedIn, ProvidersPage),
    ...guardedRoutes('providerRoute-4', `${baseUrl}/:id/editar`, isLoggedIn, ProvidersPage, {formView: true}),
];
