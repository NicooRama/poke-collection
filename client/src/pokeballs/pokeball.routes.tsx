import {guardedRoutes} from '../core/routing/route.utils';
import {PokeballsPage} from './PokeballsPage';

const baseUrl = `/pokeballs`;

export const pokeballRoutes = (isLoggedIn: boolean) => [
    ...guardedRoutes('pokeballRoute-1', baseUrl, isLoggedIn, PokeballsPage),
    ...guardedRoutes('pokeballRoute-2', `${baseUrl}/nuevo`, isLoggedIn, PokeballsPage, {formView: true}),
    ...guardedRoutes('pokeballRoute-3', `${baseUrl}/:id`, isLoggedIn, PokeballsPage),
    ...guardedRoutes('pokeballRoute-4', `${baseUrl}/:id/editar`, isLoggedIn, PokeballsPage, {formView: true}),
];
