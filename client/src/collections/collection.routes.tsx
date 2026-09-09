import {guardedRoutes} from '../core/routing/route.utils';
import {CollectionPage} from './CollectionPage';
import {CollectionFormPage} from './CollectionFormPage';
import {CollectionDetailsPage} from './CollectionDetailsPage';
import {CollectionComparePage} from './compare/CollectionComparePage';
import {COMPARE_URL} from './compare/collectionCompare.utils';

const baseUrl = `/colecciones`;

export const collectionRoutes = (isLoggedIn: boolean) => [
    ...guardedRoutes('CollectionRoute-1', baseUrl, isLoggedIn, CollectionPage),
    ...guardedRoutes('CollectionRoute-2', `${baseUrl}/nueva`, isLoggedIn, CollectionFormPage),
    // Va antes que `:id` para dejar claro que `comparar` no es una colección;
    // react-router prioriza el segmento estático igual.
    ...guardedRoutes('CollectionCompareRoute', COMPARE_URL, isLoggedIn, CollectionComparePage),
    ...guardedRoutes('CollectionRoute-3', `${baseUrl}/:id`, isLoggedIn, CollectionDetailsPage),
    ...guardedRoutes('CollectionRoute-4', `${baseUrl}/:id/editar`, isLoggedIn, CollectionFormPage, {editMode: true}),
];
