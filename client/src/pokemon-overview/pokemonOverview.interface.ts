import {CollectionVariant, EvolutionCondition, PokemonVariant} from '../collections/collection.interface';
import {Status} from '../groups/group.interface';

/** Lo que devuelve `GET /pokes/:id/overview`: la PokeAPI, curada. */
export interface PokemonOverview {
    id: number;
    name: string;
    order: number;
    /** Decímetros, como lo guarda la PokeAPI. */
    height: number;
    /** Hectogramos, como lo guarda la PokeAPI. */
    weight: number;
    baseExperience: number | null;
    isDefault: boolean;
    types: string[];
    abilities: {name: string; isHidden: boolean; slot: number}[];
    stats: {name: string; base: number; effort: number}[];
    heldItems: string[];
    moves: {name: string; method: string | null; level: number | null; versionGroup: string | null}[];
    sprites: {
        front: string | null;
        frontShiny: string | null;
        frontFemale: string | null;
        back: string | null;
        backShiny: string | null;
        officialArtwork: string | null;
        officialArtworkShiny: string | null;
        home: string | null;
        homeShiny: string | null;
        showdown: string | null;
    };
    cry: string | null;
    image: {normal: string; shiny: string};
    region: string | null;
    forms: {name: string; url: string}[];
    hasFemaleVariant: boolean;
    species: PokemonSpecies | null;
}

export interface PokemonSpecies {
    id: number;
    name: string;
    displayName: string;
    genus: string;
    flavorText: string;
    generation: number | null;
    habitat: string | null;
    color: string | null;
    shape: string | null;
    growthRate: string | null;
    captureRate: number;
    baseHappiness: number | null;
    hatchCounter: number | null;
    eggGroups: string[];
    /** -1 sin género; si no, octavos de probabilidad de que sea hembra. */
    genderRate: number;
    hasGenderDifferences: boolean;
    formsSwitchable: boolean;
    isBaby: boolean;
    isLegendary: boolean;
    isMythical: boolean;
    evolutionChainId: number | null;
    evolvesFrom: string | null;
    varieties: {name: string; id: number | null; isDefault: boolean}[];
    pokedexNumbers: {entryNumber: number; pokedex: string}[];
}

/** Un registro del pokémon dentro de una colección: una variante, un género, una forma. */
export interface CollectionStatusEntry {
    variant: PokemonVariant;
    gender: 'male' | 'female';
    form: string | null;
    status: Status;
    quantity: number;
    observations: string[];
    isFromGo: boolean;
    alpha: boolean;
    /** Estado de cada variante de la colección, por `type`. */
    variantStatuses: Record<string, Status>;
}

/** Lo que devuelve `GET /collections/pokemon-status/:pokemonId`, una fila por colección. */
export interface CollectionStatus {
    collectionId: string;
    name: string;
    description?: string;
    type: 'normal' | 'dynamax' | 'shadow';
    generation: number | null;
    pokedexId: number | null;
    pokemonIds: number[];
    variants: CollectionVariant[];
    /** Si el pokémon entra en la colección: por generación, pokédex, lista de GO o elegido a mano. */
    applies: boolean;
    entries: CollectionStatusEntry[];
}

/** Un nodo del árbol evolutivo. `condition` es cómo se llega A ESTE nodo. */
export interface EvolutionNode {
    specieId: number;
    pokemonId: number;
    name: string;
    image: {normal: string; shiny: string} | null;
    generation: number | null;
    isBaby: boolean;
    condition: EvolutionCondition | null;
    evolvesTo: EvolutionNode[];
}

export interface EvolutionTree {
    evolutionChainId: number;
    babyTriggerItem: string | null;
    root: EvolutionNode;
}
