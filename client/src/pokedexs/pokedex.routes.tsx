import {publicRoutes} from '../core/routing/route.utils';
import {PokedexPage} from './PokedexPage';
import {PokedexDetailsPage} from './PokedexDetailsPage';

const baseUrl = `/pokedexes`;

export const pokedexRoutes = () => [
    ...publicRoutes('PokedexRoute-1', baseUrl, PokedexPage),
    ...publicRoutes('PokedexRoute-2', `${baseUrl}/:id`, PokedexDetailsPage),
];
