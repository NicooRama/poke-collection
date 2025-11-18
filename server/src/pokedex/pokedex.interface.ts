import { Pokemon } from "../pokemon/pokemon.interface";

export interface PokedexEntry {
  id: number;
  name: string;
  key: string;
  entriesNumber?: number;
  description?: string;
  region?: string;
}

export interface PokedexListResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: {
    name: string;
    url: string;
  }[];
}

export interface PokedexDetailResponse {
  id: number;
  name: string;
  is_main_series: boolean;
  descriptions: {
    description: string;
    language: {
      name: string;
      url: string;
    }
  }[];
  names: {
    name: string;
    language: {
      name: string;
      url: string;
    }
  }[];
  pokemon_entries: {
    entry_number: number;
    pokemon_species: {
      name: string;
      url: string;
    }
  }[];
  region: {
    name: string;
    url: string;
  } | null;
  version_groups: {
    name: string;
    url: string;
  }[];
}

export interface PokemonEntry extends Pokemon {
  pokeApiSpecies?: {
    name: string;
    url: string;
  };
  entryNumber?: number;
}

export interface EnhancedPokedexDetailResponse extends Omit<PokedexDetailResponse, 'pokemon_entries'> {
  entries: PokemonEntry[];
} 