import {guardedRoutes} from '../../core/routing/route.utils';
import {ShadowPokemonListPage} from './ShadowPokemonListPage';
import {ShadowPokemonFormPage} from './ShadowPokemonFormPage';

const baseUrl = `/go/shadow`;

export const shadowPokemonRoutes = (isLoggedIn: boolean) => [
    ...guardedRoutes('ShadowPokemonRoute-1', baseUrl, isLoggedIn, ShadowPokemonListPage),
    ...guardedRoutes('ShadowPokemonRoute-2', `${baseUrl}/nuevo`, isLoggedIn, ShadowPokemonFormPage),
    // Edit page route could be added here later
];
