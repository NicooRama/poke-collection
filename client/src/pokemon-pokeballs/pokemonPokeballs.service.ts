import {getAllPages} from '../core/getAllPages';
import { apiAxiosInstance } from '../core/axios';
import { PokemonPokeballs } from './pokemonPokeballs.interface';

export const PokemonPokeballsService = {
  create: (doc: PokemonPokeballs) =>
    apiAxiosInstance.post('/pokemon-pokeballs', doc),

  update: (doc: PokemonPokeballs) =>
    apiAxiosInstance.patch(`/pokemon-pokeballs/${doc._id}`, doc),

  delete: (id: string) =>
    apiAxiosInstance.delete(`/pokemon-pokeballs/${id}`),

  all: async (params: any = {}) => {
    return getAllPages('/pokemon-pokeballs', params);
  },

  find: async (id: string, params: any = {}) => {
    const response = await apiAxiosInstance.get(`/pokemon-pokeballs/${id}`, { params });
    return response.data;
  },
};
