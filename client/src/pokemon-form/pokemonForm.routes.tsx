import {guardedRoutes} from '../core/routing/route.utils';
import {PokemonFormListPage} from './PokemonFormListPage';
import {PokemonFormFormPage} from './PokemonFormFormPage';

const baseUrl = `/pokemon-forms`;

export const pokemonFormRoutes = (isLoggedIn: boolean) => [
    ...guardedRoutes('PokemonFormRoute-1', baseUrl, isLoggedIn, PokemonFormListPage),
    ...guardedRoutes('PokemonFormRoute-2', `${baseUrl}/nuevo`, isLoggedIn, PokemonFormFormPage),
    ...guardedRoutes('PokemonFormRoute-3', `${baseUrl}/:id/editar`, isLoggedIn, PokemonFormFormPage),
];
