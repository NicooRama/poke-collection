import { deleteUndefinedProps, objectToQueryParam, ObjectUtils } from "@consus/js-utils";
import { useQueryParams } from "@consus/react-ui";
import { useQuery } from "react-query";
import { EnhancedPokedexDetailResponse as EnhancedPokedexDetail, Pokedex, PokedexDetailResponse } from "./pokedex.interface";
import { PokedexService } from "./pokedex.service";

const key = 'pokedexes';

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
    const normalizedData = data?.reverse() || [];
    return [normalizedData, isLoading]
}

export const useSelectedPokedex = (id: string): [EnhancedPokedexDetail, boolean] => {
    const {data, isLoading} = useQuery([key, id], () => {
        if (!id) return Promise.resolve(null)
        return PokedexService.find(id)
    });
    return [data, isLoading]
}
