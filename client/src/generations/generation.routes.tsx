import {guardedRoutes} from '../core/routing/route.utils';
import {SelectGenerationPage} from './SelectGenerationPage/SelectGenerationPage';
import {InitializeErrorPage} from './InitializeErrorPage';
import {InitializingPage} from './InitializingPage';

export const generationRoutes = (isLoggedIn = false) => [
    ...guardedRoutes('generationRoute-1', '/inicializar', isLoggedIn, SelectGenerationPage),
    ...guardedRoutes('generationRoute-2', '/inicializar/error', isLoggedIn, InitializeErrorPage),
    ...guardedRoutes('generationRoute-3', '/inicializar/iniciando', isLoggedIn, InitializingPage),
];
