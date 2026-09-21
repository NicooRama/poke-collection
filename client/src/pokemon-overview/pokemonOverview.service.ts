import {apiAxiosInstance} from '../core/axios';
import {CollectionStatus, EvolutionTree, PokemonOverview} from './pokemonOverview.interface';

export const PokemonOverviewService = {
    overview: async (id: string | number): Promise<PokemonOverview> => {
        const response = await apiAxiosInstance.get(`/pokes/${id}/overview`);
        return response.data;
    },
    evolutionTree: async (id: string | number): Promise<EvolutionTree | null> => {
        const response = await apiAxiosInstance.get(`/pokes/${id}/evolution-tree`);
        return response.data || null;
    },
    collectionsStatus: async (id: string | number): Promise<CollectionStatus[]> => {
        const response = await apiAxiosInstance.get(`/collections/pokemon-status/${id}`);
        return response.data || [];
    },
};
