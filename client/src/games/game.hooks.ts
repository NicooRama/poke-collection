import {useMutation, useQuery, useQueryClient} from "react-query";
import {GameComparison, GameDexEntry, PlayableGame} from "./game.interface";
import {GameService} from "./game.service";
import {NotifierService} from "../shared/notifier.service";
import {GameMessages} from "./game.messages";

const gamesKey = 'games';
const dexKey = 'gameDex';
const comparisonKey = 'gameComparison';

/** La comparación necesita al menos dos juegos; con menos no se pide nada. */
export const MIN_COMPARED_GAMES = 2;
export const MAX_COMPARED_GAMES = 3;

export const useGames = (): [PlayableGame[], boolean] => {
    const {data, isLoading} = useQuery([gamesKey], () => GameService.all());
    return [data || [], isLoading];
};

export const useGameDex = (version?: string): [GameDexEntry[], boolean] => {
    const {data, isLoading} = useQuery(
        [dexKey, version],
        () => (version ? GameService.pokedex(version) : Promise.resolve([])),
        {enabled: !!version},
    );
    return [data || [], isLoading];
};

export const useGameComparison = (versions: string[]): [GameComparison | undefined, boolean] => {
    const enabled = versions.length >= MIN_COMPARED_GAMES && versions.length <= MAX_COMPARED_GAMES;
    const {data, isLoading} = useQuery(
        [comparisonKey, versions.join(',')],
        () => GameService.compare(versions),
        {enabled},
    );
    return [data, enabled && isLoading];
};

/**
 * Marcar un pokemon es la interaccion principal de la pantalla, asi que se
 * aplica optimista: el check responde al instante y si el PATCH falla se
 * revierte la lista al estado anterior.
 */
export const useSetCaught = (version?: string) => {
    const queryClient = useQueryClient();

    const mutation = useMutation(
        ({pokemonId, caught}: { pokemonId: number; caught: boolean }) =>
            GameService.setCaught(version as string, pokemonId, caught),
        {
            onMutate: async ({pokemonId, caught}) => {
                await queryClient.cancelQueries({queryKey: [dexKey, version]});
                const previous = queryClient.getQueryData<GameDexEntry[]>([dexKey, version]);

                queryClient.setQueryData<GameDexEntry[]>([dexKey, version], (entries = []) =>
                    entries.map((entry) => (entry.pokemonId === pokemonId ? {...entry, caught} : entry)),
                );

                return {previous};
            },
            onError: (_error, _variables, context: any) => {
                if (context?.previous) {
                    queryClient.setQueryData([dexKey, version], context.previous);
                }
                NotifierService.showError(GameMessages.UPDATE_ERROR);
            },
        },
    );

    return (pokemonId: number, caught: boolean) => mutation.mutate({pokemonId, caught});
};
