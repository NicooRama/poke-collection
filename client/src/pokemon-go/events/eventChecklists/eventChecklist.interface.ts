import {Pokemon} from "../../../collections/collection.interface";

export interface EventPokemon {
    id: string;
    description: string;
    pokemon?: Pokemon;
    shinyAvailable?: boolean;
    shinyBoost?: boolean;
}

export interface Biome {
    name: string;
    icon?: string;
    color?: string;
    schedules: [[string, string]] //[[10:00, 11:00],[11:00, 12:00]]
    pokemons: EventPokemon[];
}

export interface Raid {
    schedules?: [[string, string]];
    level: number;
    pokemons: EventPokemon[];
}

export interface Egg {
    km: number;
    pokemons: EventPokemon[];
}

export interface Common {
    pokemons: EventPokemon[];
}


export interface EventChecklist {
    _id?: string;
    key: string;
    name: string;
    commons: Common;
    biomes: Biome[];
    raids: Raid[];
    eggs: Egg[];
    unowns: Common;
}
