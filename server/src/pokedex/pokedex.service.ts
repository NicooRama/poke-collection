import axios from 'axios';
import { PokemonEntry, EnhancedPokedexDetailResponse, PokedexDetailResponse, PokedexEntry, PokedexListResponse } from './pokedex.interface';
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
      const response = await axios.get<PokedexListResponse>(`${this.BASE_URL}/pokedex?limit=1000`);
      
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
            entriesNumber: detailResponse.data.pokemon_entries.length,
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
      
      // Create a map of entry numbers by Pokemon name for later use
      const entryNumberMap = new Map();
      pokedexData.pokemon_entries.forEach(entry => {
        entryNumberMap.set(entry.pokemon_species.name.toLowerCase(), entry.entry_number);
      });
      
      // Fetch all Pokemon from our database that match the names in the pokedex
      const dbPokemons = await PokemonModel.find(
        { name: { $in: pokemonNames } }
      ).lean();
      
      // Keep track of which Pokémon we found in the database
      const foundPokemonNames = new Set(dbPokemons.map(pokemon => pokemon.name.toLowerCase()));
      
      // Create an enhanced entry for each Pokemon that includes our database data
      const enhancedPokemonEntries: PokemonEntry[] = [];
      
      // Add database Pokemon to the entries
      for (const dbPokemon of dbPokemons) {
        const pokemonName = dbPokemon.name.toLowerCase();
        const entryNumber = entryNumberMap.get(pokemonName);
        
        enhancedPokemonEntries.push({
          ...dbPokemon as unknown as PokemonEntry,
          entryNumber: entryNumber,
        });
      }
      
      // Add entries for Pokemon that are in the PokeAPI but not in our database
      for (const entry of pokedexData.pokemon_entries) {
        const pokemonName = entry.pokemon_species.name.toLowerCase();
        
        // Skip if we already have this Pokemon in the enhanced entries
        if (foundPokemonNames.has(pokemonName)) {
          continue;
        }
        
        // Add a placeholder entry with basic info from PokeAPI
        enhancedPokemonEntries.push({
          id: -1, // Placeholder ID for Pokemon not in our database
          number: -1, // Placeholder number
          name: entry.pokemon_species.name,
          specieId: -1,
          evolutionChainId: -1,
          generation: -1,
          image: {
            normal: '',
            shiny: ''
          },
          entryNumber: entry.entry_number,
          hasFemaleVariant: false,
          region: null,
          gender: null,
          forms: []
        });
      }
      
      // Sort the entries by entry number
      enhancedPokemonEntries.sort((a, b) => {
        if (a.entryNumber && b.entryNumber) {
          return a.entryNumber - b.entryNumber;
        }
        return 0;
      });
      
      delete pokedexData.pokemon_entries;
      delete pokedexData.version_groups;

      // Return the enhanced response
      return {
        ...pokedexData,
        entries: enhancedPokemonEntries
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
} 