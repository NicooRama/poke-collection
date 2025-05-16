import axios from 'axios';
import { EnhancedPokedexDetailResponse, PokedexDetailResponse, PokedexEntry, PokedexListResponse } from './pokedex.interface';
import { logger } from '../core/logger';
import { Result } from '@consus/node-core';
import { PokemonModel } from '../pokemon/pokemon.model';

export class PokedexService {
  private static readonly BASE_URL = 'https://pokeapi.co/api/v2';
  
  /**
   * Get list of all available pokedexes
   */
  static async getAllPokedexes(): Promise<PokedexEntry[]> {
    try {
      const response = await axios.get<PokedexListResponse>(`${this.BASE_URL}/pokedex`);
      
      // Get detailed information for each pokedex
      const pokedexes: PokedexEntry[] = [];
      
      for (const result of response.data.results) {
        try {
          const detailResponse = await axios.get<PokedexDetailResponse>(result.url);
          const englishName = detailResponse.data.names.find(name => name.language.name === 'en')?.name || detailResponse.data.name;
          const englishDescription = detailResponse.data.descriptions.find(desc => desc.language.name === 'en')?.description;
          const regionName = detailResponse.data.region?.name;
          
          pokedexes.push({
            id: detailResponse.data.id,
            name: englishName,
            entries_number: detailResponse.data.pokemon_entries.length,
            description: englishDescription,
            region: regionName
          });
        } catch (error) {
          logger.error(`Failed to fetch details for pokedex ${result.name}`, {
            action: 'FETCH_POKEDEX_DETAIL',
            params: { pokedexName: result.name },
            error
          });
        }
      }
      
      return pokedexes.sort((a, b) => a.id - b.id);
    } catch (error) {
      logger.error('Failed to fetch pokedexes list', {
        action: 'FETCH_POKEDEX_LIST',
        error
      });
      throw error;
    }
  }
  
  /**
   * Get detailed information about a specific pokedex by ID with Pokemon data from database
   */
  static async getPokedexById(id: number): Promise<EnhancedPokedexDetailResponse> {
    try {
      // First, get the pokedex data from PokeAPI
      const response = await axios.get<PokedexDetailResponse>(`${this.BASE_URL}/pokedex/${id}`);
      const pokedexData = response.data;
      
      // Create a list of all Pokemon names from the pokedex entries
      const pokemonNames = pokedexData.pokemon_entries.map(entry => 
        entry.pokemon_species.name.toLowerCase()
      );
      
      // Fetch all Pokemon from our database that match the names in the pokedex
      const dbPokemons = await PokemonModel.find(
        { name: { $in: pokemonNames } }
      ).lean();
      
      // Create a map of Pokemon names to database entries for quick lookup
      const pokemonMap = new Map();
      dbPokemons.forEach(pokemon => {
        pokemonMap.set(pokemon.name.toLowerCase(), pokemon);
      });
      
      // Enhance the pokemon_entries with data from our database
      const enhancedPokemonEntries = pokedexData.pokemon_entries.map(entry => {
        const pokemonName = entry.pokemon_species.name.toLowerCase();
        const dbPokemon = pokemonMap.get(pokemonName);
        
        return {
          ...entry,
          db_pokemon: dbPokemon || undefined
        };
      });
      
      // Return the enhanced response
      return {
        ...pokedexData,
        pokemon_entries: enhancedPokemonEntries
      };
    } catch (error) {
      logger.error(`Failed to fetch pokedex with ID ${id}`, {
        action: 'FETCH_POKEDEX_BY_ID',
        params: { pokedexId: id },
        error
      });
      throw error;
    }
  }
  
  /**
   * Get detailed information about a specific pokedex by name with Pokemon data from database
   */
  static async getPokedexByName(name: string): Promise<EnhancedPokedexDetailResponse> {
    try {
      // First, get the pokedex data from PokeAPI
      const response = await axios.get<PokedexDetailResponse>(`${this.BASE_URL}/pokedex/${name}`);
      const pokedexData = response.data;
      
      // Create a list of all Pokemon names from the pokedex entries
      const pokemonNames = pokedexData.pokemon_entries.map(entry => 
        entry.pokemon_species.name.toLowerCase()
      );
      
      // Fetch all Pokemon from our database that match the names in the pokedex
      const dbPokemons = await PokemonModel.find(
        { name: { $in: pokemonNames } }
      ).lean();
      
      // Create a map of Pokemon names to database entries for quick lookup
      const pokemonMap = new Map();
      dbPokemons.forEach(pokemon => {
        pokemonMap.set(pokemon.name.toLowerCase(), pokemon);
      });
      
      // Enhance the pokemon_entries with data from our database
      const enhancedPokemonEntries = pokedexData.pokemon_entries.map(entry => {
        const pokemonName = entry.pokemon_species.name.toLowerCase();
        const dbPokemon = pokemonMap.get(pokemonName);
        
        return {
          ...entry,
          db_pokemon: dbPokemon || undefined
        };
      });
      
      // Return the enhanced response
      return {
        ...pokedexData,
        pokemon_entries: enhancedPokemonEntries
      };
    } catch (error) {
      logger.error(`Failed to fetch pokedex with name ${name}`, {
        action: 'FETCH_POKEDEX_BY_NAME',
        params: { pokedexName: name },
        error
      });
      throw error;
    }
  }
} 