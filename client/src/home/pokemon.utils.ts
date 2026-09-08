import { StrUtils } from "@consus/js-utils";
import {ConsusIntent} from "@consus/react-ui";
import {Group, PokemonFigure, Status} from "../groups/group.interface";
import {Pokemon, PokemonForm} from "../collections/collection.interface";
import { config } from "../core/config";
import { DynamaxPokemon } from "../pokemon-go/dynamax/dynamaxPokemon.interface";
import { ShadowPokemon } from "../pokemon-go/shadow/shadowPokemon.interface";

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
    if (status === 'perfect') return 'Perfecto';
    return 'Faltante';
}

export const getStatus = (group: Group) => {
    if(isOwned(group)) return 'owned';
    if(group.pokemons.some((pokemon: PokemonFigure) => pokemon.status === 'pending')) return 'pending';
    return 'shipped';
}

export const isIn = (pokemons: PokemonFigure[], pokemonSearched: PokemonFigure) => pokemons.some((pokemon) => pokemon.name === pokemonSearched.name);

export const isOwned = (group: Group) => group.pokemons.every((pokemon) => pokemon.status === 'owned');
export const isShipped = (group: Group) => group.pokemons.every((pokemon) => pokemon.status === 'shipped');
export const hasProviders = (entity: Group | PokemonFigure) => entity.providers.length > 0;

/*
 * Sólo lee `name`, así que el parámetro es lo mínimo que necesita.
 *
 * Enumerar los cinco tipos concretos obligaba a castear en cada llamada desde
 * algo que no estuviera en la lista — `/pokemon-forms` tiene su propia interfaz
 * `PokemonForm`, distinta de la de colecciones, y llamaba con `as any`.
 */
export const displayPokemon = (pokemon: {name: string}) => {
    const parts = StrUtils.firstCapitalize(pokemon.name.replace(/\-/g, ' ')).split(' ');
    const normalizedName = parts.map((part) => part.length === 1 ? part.toUpperCase() : part).join(' ');
    if(pokemon.name.includes('gmax')) return `${normalizedName.replace('gmax', '').trim()} Gigantamax`;
    if(pokemon.name.includes('mega')) return `Mega ${normalizedName.replace('mega', '')}`;
    return normalizedName;
};
/**
 * Intent semantico de cada estado de coleccion.
 *
 * Hasta v4 esto eran cuatro mapas (`statusColorMap`, `statusNormalColorMap`,
 * `statusStrongColorMap`, `statusStrongestColorMap`) que devolvian el mismo
 * color en cuatro intensidades del theme. v5 no expone intensidades: cada
 * componente deriva sus tokens (`bg-{intent}-soft`, `fg-{intent}`,
 * `border-{intent}`...) del intent, asi que alcanza con un mapa.
 */
export const statusIntentMap: Map<string, ConsusIntent> = new Map([
    ['owned', 'success'],
    ['shipped', 'warning'],
    ['pending', 'danger'],
    ['perfect', 'brand'],
]);

/** Intent de un estado, con `neutral` como fallback para estados desconocidos. */
export const statusIntent = (status?: string): ConsusIntent =>
    statusIntentMap.get(status ?? '') ?? 'neutral';

export const getPokemonImageUrl = (id: string | number) => {
    return `${config.pokemonImageBaseUrl}${id}.png`;
}
