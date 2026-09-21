import {publicRoutes} from '../core/routing/route.utils';
import {PokemonOverviewPage} from './PokemonOverviewPage';
import {PokemonOverviewDetailsPage} from './PokemonOverviewDetailsPage';

const baseUrl = '/pokemon-overview';

/*
 * Públicas: la ficha y las pokeballs son de todos. Lo único personal —el estado
 * en tus colecciones— lo pide el detalle sólo si hay sesión.
 */
export const pokemonOverviewRoutes = () => [
    ...publicRoutes('pokemonOverviewRoute-1', baseUrl, PokemonOverviewPage),
    ...publicRoutes('pokemonOverviewRoute-2', `${baseUrl}/:id`, PokemonOverviewDetailsPage),
];
