import {EventPokemon} from "../eventChecklists/eventChecklist.interface";

export interface GoEvent {
    name: string;
    startDate: Date;
    endDate: Date;
}

export interface FeatureHour extends GoEvent {
    pokemons: EventPokemon[];
    bonusType: 'exp' | 'evolution' | 'stardust' | 'candy';
}

export interface LegendaryHour extends GoEvent {
    pokemons: EventPokemon[];
}

export interface MonthEvent {
    _id?: string;
    key: string;
    month: number;
    year: number;
    featuredHours: FeatureHour[];
    legendaryHours: LegendaryHour[];
}
