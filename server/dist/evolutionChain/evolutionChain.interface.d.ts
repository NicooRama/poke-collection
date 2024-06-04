interface Evolution {
    evolution_details: any[];
    evolves_to: Evolution;
    is_baby: boolean;
    species: {
        name: string;
        url: string;
    };
}
export interface EvolutionChain {
    baby_trigger_item: any;
    chain: Evolution;
    id: number;
}
export {};
