import {guardedRoutes} from '../../core/routing/route.utils';
import {GoCollectionPage} from './GoCollectionPage';

export const goCollectionRoutes = (isLoggedIn: boolean) => [
    ...guardedRoutes('GoCollectionRoute', '/go/coleccion', isLoggedIn, GoCollectionPage),
];
