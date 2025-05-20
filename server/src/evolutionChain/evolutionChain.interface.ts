
export interface EvolutionDetailsItem {
    name: string;
    url: string;
}

export interface EvolutionDetails {
    gender: number,
    held_item: EvolutionDetailsItem,
    item: EvolutionDetailsItem,
    known_move: EvolutionDetailsItem,
    known_move_type: EvolutionDetailsItem,
    location: EvolutionDetailsItem,
    min_affection: number,
    min_beauty: number,
    min_happiness: number,
    min_level: number,
    needs_overworld_rain: boolean,
    party_species: EvolutionDetailsItem,
    party_type: EvolutionDetailsItem,
    relative_physical_stats: number,
    time_of_day: string,
    trade_species: EvolutionDetailsItem,
    trigger: EvolutionDetailsItem,
    turn_upside_down: boolean
}
export interface Evolution {
    evolution_details: EvolutionDetails[];
    evolves_to: Evolution[];
    species: {
        name: string;
        url: string;
    }
}

export interface EvolutionChain {
    baby_trigger_item: any;
    chain: Evolution;
    id: number;
}
