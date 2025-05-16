export interface PokedexEntry {
  id: number;
  name: string;
  entries_number?: number;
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

export interface EnhancedPokemonEntry {
  entry_number: number;
  pokemon_species: {
    name: string;
    url: string;
  };
  db_pokemon?: {
    id: number | string;
    number: number;
    name: string;
    specieId: number;
    evolutionChainId: number;
    generation: number;
    image: {
      normal: string;
      shiny: string;
      normalFemale?: string;
      shinyFemale?: string;
    };
    region?: string;
    gender?: string;
    form?: {
      name: string;
      url: string;
    };
  };
}

export interface EnhancedPokedexDetailResponse extends Omit<PokedexDetailResponse, 'pokemon_entries'> {
  pokemon_entries: EnhancedPokemonEntry[];
} 