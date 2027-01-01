import {GoPokemon, GoRarity} from './goCollection.interface';

export type GoRegion = 'kanto' | 'johto' | 'hoenn' | 'sinnoh' | 'unova' | 'kalos' | 'alola' | 'galar' | 'hisui' | 'paldea';

/** Los filtros del panel "Más filtros". Dentro de un grupo se suman; entre grupos se cruzan. */
export interface GoFilters {
    types: string[];
    rarity?: GoRarity;
    regions: GoRegion[];
}

export const NO_FILTERS: GoFilters = {types: [], regions: []};

export const TYPES = ['normal', 'fire', 'water', 'grass', 'electric', 'ice', 'fighting', 'poison', 'ground', 'flying',
    'psychic', 'bug', 'rock', 'ghost', 'dragon', 'dark', 'steel', 'fairy'];

export const RARITIES: { value: GoRarity, label: string }[] = [
    {value: 'legendary', label: 'Legendarios'},
    {value: 'mythical', label: 'Singulares'},
    {value: 'ultraBeast', label: 'Ultraentes'},
];

/** `lastDex` es el último número de pokédex de la región. Hisui va aparte: GO la cuenta en la novena generación. */
export const REGIONS: { value: GoRegion, label: string, lastDex: number }[] = [
    {value: 'kanto', label: 'Kanto', lastDex: 151},
    {value: 'johto', label: 'Johto', lastDex: 251},
    {value: 'hoenn', label: 'Hoenn', lastDex: 386},
    {value: 'sinnoh', label: 'Sinnoh', lastDex: 493},
    {value: 'unova', label: 'Teselia', lastDex: 649},
    {value: 'kalos', label: 'Kalos', lastDex: 721},
    {value: 'alola', label: 'Alola', lastDex: 809},
    {value: 'galar', label: 'Galar', lastDex: 898},
    {value: 'hisui', label: 'Hisui', lastDex: 905},
    {value: 'paldea', label: 'Paldea', lastDex: Infinity},
];

/** Una forma regional es de su región (Vulpix de Alola, Alola); el resto, de donde está su número de pokédex. */
export const regionOf = (pokemon: GoPokemon): GoRegion => pokemon.region !== 'original'
    ? pokemon.region as GoRegion
    : REGIONS.find(region => pokemon.dexNr <= region.lastDex)!.value;

/** "Legendarios" incluye también a los singulares y a los ultraentes. */
const matchesRarity = (pokemon: GoPokemon, rarity: GoRarity) =>
    rarity === 'legendary' ? !!pokemon.rarity : pokemon.rarity === rarity;

export const matchesFilters = (pokemon: GoPokemon, {types, rarity, regions}: GoFilters) =>
    (!types.length || pokemon.types.some(type => types.includes(type)))
    && (!rarity || matchesRarity(pokemon, rarity))
    && (!regions.length || regions.includes(regionOf(pokemon)));

export const countFilters = ({types, rarity, regions}: GoFilters) => types.length + regions.length + (rarity ? 1 : 0);
