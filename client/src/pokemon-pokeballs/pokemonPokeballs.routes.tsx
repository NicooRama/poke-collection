import {publicRoutes} from '../core/routing/route.utils';
import {PokemonPokeballsPage} from './PokemonPokeballsPage';

export const pokemonPokeballsRoutes = () => [
    ...publicRoutes('pokemonPokeballsRoute-1', '/pokemon-pokeballs', PokemonPokeballsPage),
];
