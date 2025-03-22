import {EventPokemon} from "../eventChecklists/eventChecklist.interface";
import { EventType } from "./monthEvent.types";

export interface EventBonus {
    type: 'exp' | 'evolution' | 'stardust' | 'candy' | 'hatch' | 'lure' | 'incense' | 'trade';
    multiplier: number;
}

export interface Raid {
    pokemon: EventPokemon;
    level: number;
}

export interface Egg {
    pokemon: EventPokemon;
    kms: number;
}

export interface FieldResearch {
    pokemon: EventPokemon;
    research: string;
}

export interface MonthEvent{
    _id?: string;
    name: string;
    startDate: Date;
    endDate: Date;
    type: EventType;
    pokemons?: EventPokemon[];
    bonus?: EventBonus;
    communityType?: 'normal' | 'classic';
    bonuses?: EventBonus[];
    fieldResearches?: FieldResearch[];
    raids?: Raid[];
    eggs?: Egg[];
    incense?: EventPokemon[];
    lure?: EventPokemon[];
    wilds?: EventPokemon[];
    snapshots?: EventPokemon[];
}
