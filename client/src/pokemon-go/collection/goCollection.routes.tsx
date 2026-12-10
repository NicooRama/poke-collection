import {guardedRoutes} from '../../core/routing/route.utils';
import {GoCollectionPage} from './GoCollectionPage';
import {GoBackgroundAdminPage} from './backoffice/GoBackgroundAdminPage';

export const goCollectionRoutes = (isLoggedIn: boolean) => [
    ...guardedRoutes('GoCollectionRoute', '/go/coleccion', isLoggedIn, GoCollectionPage),
    ...guardedRoutes('GoBackgroundAdminRoute', '/go/fondos', isLoggedIn, GoBackgroundAdminPage),
];
