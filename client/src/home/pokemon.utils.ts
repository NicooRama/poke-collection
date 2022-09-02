import { StrUtils } from "@consus/js-utils";
import {ThemeColorIndex} from "@consus/react-ui-v2";
import {Group, Pokemon, Status} from "./pokemon.interface";

export const createProvider = () => ({
    name: '',
    options: [
        createOption()
    ]
});

export const createOption = () => ({
        pokemons: [],
        link: '',
        price: '',
        country: '',
        favorite: false
    }
)
export const statusToDisplay = (status: Status) => {
    if (status === 'owned') return 'Conseguido';
    if (status === 'shipped') return 'En camino';
    return 'Faltante';
}

export const getStatus = (group: Group) => {
    if(isOwned(group)) return 'owned';
    if(group.pokemons.some((pokemon) => pokemon.status === 'pending')) return 'pending';
    return 'shipped';
}

export const isIn = (pokemons: Pokemon[], pokemonSearched: Pokemon) => pokemons.some((pokemon) => pokemon.name === pokemonSearched.name);

export const isOwned = (group: Group) => group.pokemons.every((pokemon) => pokemon.status === 'owned');
export const isShipped = (group: Group) => group.pokemons.every((pokemon) => pokemon.status === 'shipped');
export const hasProviders = (entity: Group | Pokemon) => entity.providers.length > 0;

export const displayPokemon = (pokemon: Pokemon) => StrUtils.firstCapitalize(pokemon.name);

export const statusColorMap: Map<string, ThemeColorIndex> = new Map([
    ['owned', 'success.lighten'],
    ['shipped', 'warn.lighten'],
    ['pending', 'error.lighten'],
]);

export const statusStrongColorMap: Map<string, ThemeColorIndex> = new Map([
    ['owned', 'success.light'],
    ['shipped', 'warn.light'],
    ['pending', 'error.light'],
]);

export const statusStrongestColorMap: Map<string, ThemeColorIndex> = new Map([
    ['owned', 'success.dark'],
    ['shipped', 'warn.dark'],
    ['pending', 'error.dark'],
]);

