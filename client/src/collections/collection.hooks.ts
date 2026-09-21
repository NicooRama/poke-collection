import {useMutation, useQuery, useQueryClient} from "react-query";
import {useQueryParams} from '@consus/react-ui';
import {CollectionService} from "./collection.service";
import {deleteUndefinedProps, objectToQueryParam} from "@consus/js-utils";
import {ObjectUtils} from "@consus/js-utils";
import {Collection, PokemonFromCollection} from "./collection.interface";
import {AxiosResponse} from "axios";
import {useNavigate,useParams} from "react-router-dom";
import {NotifierService} from "../shared/notifier.service";
import {CollectionMessages} from "./collection.messages";
import {useCallback} from 'react';
import {getGroupByEvolutionChainIds} from "../pokes/pokemon.service";
import {usePokeParams} from "../pokes/pokemon.hooks";

const key = 'collections';

export const useCollection = (id: string): [Collection, boolean] => {
    const {data, isLoading} = useQuery([key, id], () => {
        if (!id) return Promise.resolve(null)
        return CollectionService.find(id)
    });
    return [data, isLoading]
}

export const useGetEvolutionChainIds = (id: string): () => Promise<number[]> => {
    const {params} = usePokeParams();
    const [collection] = useCollection(id);

    const fetch = useCallback(async () => {
        if(!collection) return [];
        return await getGroupByEvolutionChainIds(id, collection?.generation, params);
    }, [id, collection, params]);

    return fetch;
}

export const usePokesCollected = (id: string): [Map<String, PokemonFromCollection>, boolean] => {
    const {data, isLoading} = useQuery(
        {
            queryKey: [key, 'collection', id, 'pokes'],
            queryFn: async () => {
                const data = await CollectionService.pokemons(id);
                const map: Map<string, PokemonFromCollection> = new Map([]);

                (data || []).forEach((poke: PokemonFromCollection) => {
                    map.set(`${poke.id}-${poke.region}-${poke.variant}-${poke.gender}${poke.form ? `-${poke.form}` : ''}`, poke);
                });
                return map;
            },
            enabled: !!id,
        });
    return [data || new Map<string, PokemonFromCollection>([]), isLoading]
}

export const useUpdatePokemonCollected = (): [(values: PokemonFromCollection) => Promise<void>, boolean] => {
    const queryClient = useQueryClient();
    const {id = ''} = useParams<{id: string }>();
    const mutation = useMutation((values: PokemonFromCollection) => CollectionService.updatePokemon(id, values.id, values), {
        onSuccess: async (res: AxiosResponse<{data: PokemonFromCollection, message: string}>) => {
            const pokemonSaved = res.data.data;
            queryClient.setQueriesData({ queryKey: [key, 'collection', id, 'pokes'] }, (pokesFromCollection: Map<string, PokemonFromCollection> = new Map()) => {
                pokesFromCollection.set(`${pokemonSaved.id}-${pokemonSaved.region}-${pokemonSaved.variant}-${pokemonSaved.gender}${pokemonSaved.form ? `-${pokemonSaved.form}` : ''}`, pokemonSaved);
                return pokesFromCollection;
            });
            NotifierService.showSuccess(res.data.message);
            return pokemonSaved;
        },
        onError: async() => {
            NotifierService.showError(CollectionMessages.UPDATE_ERROR);
        }
    })
    return [mutation.mutateAsync as any, mutation.isLoading];
}

export const useSaveCollection = (): [(values: any) => Promise<AxiosResponse>, boolean] => {
    const queryClient = useQueryClient();
    const navigate = useNavigate();
    const mutation = useMutation(CollectionService.create, {
        onSuccess: async (res) => {
            const collection = res.data.data;
            queryClient.invalidateQueries({ queryKey: [key] });
            navigate(`/colecciones/${collection._id}`);
        },
        onError: async(error: any) => {
            const invalidBodyAttributes = error?.response?.data?.invalidBodyAttributes;
            if (invalidBodyAttributes?.length >= 0 && invalidBodyAttributes[0].reason === "is already in use") {
                NotifierService.showError(invalidBodyAttributes[0].name === 'name' && CollectionMessages.NAME_ALREADY_IN_USE);
                return;
            }
            NotifierService.showError(CollectionMessages.SAVE_ERROR);
        }
    })
    return [mutation.mutateAsync, mutation.isLoading];
}

export const useRemoveCollection = (): [(id: string) => Promise<AxiosResponse>, boolean] => {
    const queryClient = useQueryClient()
    const mutation = useMutation(CollectionService.delete, {
        //@ts-ignore
        onSuccess: async (res, id) => {
            await queryClient.invalidateQueries({
                predicate: query =>
                    query.queryKey[0] === key && query.queryKey[1]!== id,
            });
        },
        onError: async () => {
            NotifierService.showError(CollectionMessages.REMOVE_ERROR);
        }
    });
    return [mutation.mutateAsync, mutation.isLoading]
}

export const useUpdateCollection = (): [(values: any) => Promise<AxiosResponse>, boolean] => {
    const queryClient = useQueryClient();
    const navigate = useNavigate();
    const mutation = useMutation(CollectionService.update, {
        onSuccess: async (res) => {
            const collection = res.data.data;
            queryClient.invalidateQueries({ queryKey: [key] });
            navigate(`/colecciones/${collection._id}`);
        },
        onError: async(error: any) => {
            const invalidBodyAttributes = error?.response?.data?.invalidBodyAttributes;
            if (invalidBodyAttributes?.length >= 0 && invalidBodyAttributes[0].reason === "is already in use") {
                NotifierService.showError(invalidBodyAttributes[0].name === 'name' && CollectionMessages.NAME_ALREADY_IN_USE);
                return;
            }
            NotifierService.showError(CollectionMessages.UPDATE_ERROR);
        }
    })
    return [mutation.mutateAsync, mutation.isLoading];
}

export const useCollections = () => {
    const {name} = useQueryParams();
    const filters: any = deleteUndefinedProps({
        name: name || undefined,
    });

    const params: any = deleteUndefinedProps({
        filters: !ObjectUtils.isEmpty(filters) ? objectToQueryParam(filters) : undefined,
        /* Primero el orden que dejó el usuario arrastrando; el nombre sólo
           desempata las que todavía no tienen posición guardada. */
        sort: 'order,name',
    })

    const {data, isLoading} = useQuery([key, {filters}], () => CollectionService.all(params));
    return [data || [], isLoading]
}

/**
 * Guarda el orden del listado.
 *
 * Pinta la lista nueva en la caché ANTES de que conteste el servidor: si la
 * tarjeta volviera a su lugar hasta que responde, arrastrar se sentiría roto.
 * Si falla, se invalida y vuelve lo que diga el servidor.
 */
export const useReorderCollections = (): [(collections: Collection[]) => Promise<void>, boolean] => {
    const queryClient = useQueryClient();
    const mutation = useMutation(
        (collections: Collection[]) => CollectionService.reorder(collections.map((collection) => collection._id)),
        {
            onMutate: async (collections: Collection[]) => {
                await queryClient.cancelQueries({queryKey: [key]});
                queryClient.setQueriesData({queryKey: [key]}, (previous: any) =>
                    Array.isArray(previous) ? collections : previous);
            },
            onError: async () => {
                NotifierService.showError(CollectionMessages.UPDATE_ERROR);
                await queryClient.invalidateQueries({queryKey: [key]});
            },
        },
    );

    return [mutation.mutateAsync as any, mutation.isLoading];
}

export const useSelectedCollection = (id: string) => {
    const {data, isLoading} = useQuery([key, id], () => {
        if (!id) return Promise.resolve(null)
        return CollectionService.find(id)
    });
    return [data, isLoading]
}
