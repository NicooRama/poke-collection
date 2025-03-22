
export interface EventPokemon {
    id: string;
    description: string;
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
    biomes: Biome[];
    raids: Raid[];
    eggs: Egg[];
    commons: Common;
    unowns: Common;
}
