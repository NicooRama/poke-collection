import {guardedRoutes} from '../core/routing/route.utils';
import {TomyVariantListPage} from './TomyVariantListPage';
import {TomyVariantFormPage} from './TomyVariantFormPage';

const baseUrl = `/tomy-variants`;

export const tomyVariantRoutes = (isLoggedIn: boolean) => [
    ...guardedRoutes('TomyVariantRoute-1', baseUrl, isLoggedIn, TomyVariantListPage),
    ...guardedRoutes('TomyVariantRoute-2', `${baseUrl}/nuevo`, isLoggedIn, TomyVariantFormPage),
    ...guardedRoutes('TomyVariantRoute-3', `${baseUrl}/:id/editar`, isLoggedIn, TomyVariantFormPage),
];
