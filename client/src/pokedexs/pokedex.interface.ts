import { Pokemon } from "../collections/collection.interface";

export interface Pokedex {
  id: number;
  /** Nombre para mostrar, ya formateado por el servidor: "Original Johto". */
  name: string;
  /** El slug de la PokeAPI: `original-johto`. Es la clave contra la que se resuelve el juego. */
  key?: string;
  entriesNumber?: number;
  description?: string;
  region?: string;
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