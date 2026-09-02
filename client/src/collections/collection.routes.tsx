import {guardedRoutes} from '../core/routing/route.utils';
import {CollectionPage} from './CollectionPage';
import {CollectionFormPage} from './CollectionFormPage';
import {CollectionDetailsPage} from './CollectionDetailsPage';

const baseUrl = `/colecciones`;

export const collectionRoutes = (isLoggedIn: boolean) => [
    ...guardedRoutes('CollectionRoute-1', baseUrl, isLoggedIn, CollectionPage),
    ...guardedRoutes('CollectionRoute-2', `${baseUrl}/nueva`, isLoggedIn, CollectionFormPage),
    ...guardedRoutes('CollectionRoute-3', `${baseUrl}/:id`, isLoggedIn, CollectionDetailsPage),
    ...guardedRoutes('CollectionRoute-4', `${baseUrl}/:id/editar`, isLoggedIn, CollectionFormPage, {editMode: true}),
];
