import { deleteUndefinedProps, objectToQueryParam, ObjectUtils } from "@consus/js-utils";
import { useQueryParams } from "@consus/react-ui";
import { useQuery } from "react-query";
import { EnhancedPokedexDetailResponse as EnhancedPokedexDetail, Pokedex, PokedexDetailResponse } from "./pokedex.interface";
import { PokedexService } from "./pokedex.service";
import { EvolutionCondition } from "../collections/collection.interface";

const key = 'pokedexes';
const evolutionConditionsKey = 'evolution-conditions';

export const usePokedex = (id: string): [Pokedex, boolean] => {
    const {data, isLoading} = useQuery([key, id], () => {
        if (!id) return Promise.resolve(null)
        return PokedexService.find(id)
    });
    return [data, isLoading]
}


export const usePokedexes = () => {
    const {name} = useQueryParams();
    const filters: any = deleteUndefinedProps({
        name: name || undefined,
    });

    const params: any = deleteUndefinedProps({
        filters: !ObjectUtils.isEmpty(filters) ? objectToQueryParam(filters) : undefined,
        sort: 'name',
    })

    const {data, isLoading} = useQuery([key, {filters}], () => PokedexService.all(params));
    return [data || [], isLoading]
}

export const useSelectedPokedex = (id: string): [EnhancedPokedexDetail, boolean] => {
    const {data, isLoading} = useQuery([key, id], () => {
        if (!id) return Promise.resolve(null)
        return PokedexService.find(id)
    });
    return [data, isLoading]
}

export const useEvolutionConditions = (id: string): [any, boolean] => {
    const {data, isLoading} = useQuery([key, id, evolutionConditionsKey], () => {
        if (!id) return Promise.resolve(null)
        return PokedexService.evolutionConditions(id)
    });
    const map = new Map<number, EvolutionCondition>();
    data?.forEach((condition) => {
        map.set(condition.pokemonId, condition);
    });
    return [map, isLoading]
}
