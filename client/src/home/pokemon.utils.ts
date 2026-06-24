import { StrUtils } from "@consus/js-utils";
import {ThemeColorIndex} from "@consus/react-ui";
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

export const createVariantImage = () => ({url: '', file: null});

export const createVariant = () => ({
    name: '',
    images: [createVariantImage()],
    code: '',
    status: 'pending'
});

/**
 * Variant images are persisted as URL strings but edited as {url, file} objects
 * so the storage-backed FormInputImage can capture file uploads.
 */
export const variantImagesToForm = (pokemon: PokemonFigure): PokemonFigure => ({
    ...pokemon,
    variants: (pokemon.variants || []).map((variant) => ({
        ...variant,
        images: (variant.images || []).map((image: any) =>
            typeof image === 'string' ? {url: image, file: null} : image
        ),
    })),
});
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

export const displayPokemon = (pokemon: PokemonFigure | Pokemon | PokemonForm | DynamaxPokemon | ShadowPokemon) => {
    const parts = StrUtils.firstCapitalize(pokemon.name.replace(/\-/g, ' ')).split(' ');
    const normalizedName = parts.map((part) => part.length === 1 ? part.toUpperCase() : part).join(' ');
    if(pokemon.name.includes('gmax')) return `${normalizedName.replace('gmax', '').trim()} Gigantamax`;
    if(pokemon.name.includes('mega')) return `Mega ${normalizedName.replace('mega', '')}`;
    return normalizedName;
};

export const statusColorMap: Map<string, ThemeColorIndex> = new Map([
    ['owned', 'success.lighten'],
    ['shipped', 'warn.lighten'],
    ['pending', 'error.lighten'],
    ['perfect', 'primary.lighten'],
]);

export const statusNormalColorMap: Map<string, ThemeColorIndex> = new Map([
    ['owned', 'success.normal'],
    ['shipped', 'warn.normal'],
    ['pending', 'error.normal'],
    ['perfect', 'primary.normal'],
]);

export const statusStrongColorMap: Map<string, ThemeColorIndex> = new Map([
    ['owned', 'success.darken'],
    ['shipped', 'warn.darken'],
    ['pending', 'error.darken'],
    ['perfect', 'primary.darken'],
]);

export const statusStrongestColorMap: Map<string, ThemeColorIndex> = new Map([
    ['owned', 'success.dark'],
    ['shipped', 'warn.dark'],
    ['pending', 'error.dark'],
    ['perfect', 'primary.dark'],
]);

export const getPokemonImageUrl = (id: string | number) => {
    return `${config.pokemonImageBaseUrl}${id}.png`;
}

