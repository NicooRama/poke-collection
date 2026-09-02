import {guardedRoutes} from '../../core/routing/route.utils';
import {DynamaxPokemonListPage} from './DynamaxPokemonListPage';
import {DynamaxPokemonFormPage} from './DynamaxPokemonFormPage';

const baseUrl = `/go/dynamax`;

export const dynamaxPokemonRoutes = (isLoggedIn: boolean) => [
    ...guardedRoutes('DynamaxPokemonRoute-1', baseUrl, isLoggedIn, DynamaxPokemonListPage),
    ...guardedRoutes('DynamaxPokemonRoute-2', `${baseUrl}/nuevo`, isLoggedIn, DynamaxPokemonFormPage),
    // Edit page route could be added here later
];
