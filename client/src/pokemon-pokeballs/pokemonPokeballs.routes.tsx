import {guardedRoutes} from '../core/routing/route.utils';
import {PokemonPokeballsPage} from './PokemonPokeballsPage';

export const pokemonPokeballsRoutes = (isLoggedIn: boolean) => [
    ...guardedRoutes('pokemonPokeballsRoute-1', '/pokemon-pokeballs', isLoggedIn, PokemonPokeballsPage),
];
