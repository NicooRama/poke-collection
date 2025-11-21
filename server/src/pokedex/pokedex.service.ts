import { PokemonEntry, EnhancedPokedexDetailResponse, PokedexDetailResponse, PokedexEntry, PokedexListResponse } from './pokedex.interface';
import { logger } from '../core/logger';
import { PokemonModel } from '../pokemon/pokemon.model';
import { PokemonService } from '../pokemon/pokemon.service';
import { EvolutionCondition } from '../pokemon/pokemon.interface';
import { getPokedexList, getPokedexById } from '../pokemon/api/pokemonApi.service';

export class PokedexService {
  /**
   * Get list of all available pokedexes
   */
  static async getAllPokedexes(): Promise<PokedexEntry[]> {
    try {
      const response = await getPokedexList();
      
      // Get detailed information for each pokedex
      const pokedexes: PokedexEntry[] = [];
      
      for (const result of response.results) {
        try {
          const detailResponse = await getPokedexById(result.url.split('/').reverse()[1]);
          const englishName = detailResponse.names.find(name => name.language.name === 'en')?.name || detailResponse.name;
          const englishDescription = detailResponse.descriptions.find(desc => desc.language.name === 'en')?.description;
          const regionName = detailResponse.region?.name;
          
          pokedexes.push({
            id: detailResponse.id,
            name: englishName,
            key: result.name,
            entriesNumber: detailResponse.pokemon_entries.length,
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
      
      return pokedexes.sort((a, b) => b.id - a.id);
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
      const pokedexData = await getPokedexById(id);
      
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
          forms: [],
          isMega: false,
          isGigantamax: false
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

  static async getEvolutionConditions(id: string): Promise<EvolutionCondition[]> {
    const pokedex = await PokedexService.getPokedexById(Number(id));
    // const evolutionConditions: EvolutionCondition[] = [];
  
    // for (const entry of pokedex.entries) {
    //   const evolutionCondition = await PokemonService.getEvolutionCondition(entry.id.toString());
    //   if(evolutionCondition) {
    //     evolutionConditions.push(evolutionCondition);
    //   }
    // }
  
    // return evolutionConditions;

    const pokemonIds = pokedex.entries.map(entry => entry.id.toString());
    console.log(pokemonIds);
    const evolutionConditions = await PokemonService.getEvolutionConditions(pokemonIds);
    return evolutionConditions;
  }
} 