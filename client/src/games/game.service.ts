import {apiAxiosInstance} from "../core/axios";
import {GameComparison, GameDexEntry, PlayableGame} from "./game.interface";
import {NotifierService} from "../shared/notifier.service";
import {GameMessages} from "./game.messages";

const baseUrl = '/games';

export const GameService = {
    all: async (): Promise<PlayableGame[]> => {
        try {
            const response = await apiAxiosInstance.get(`${baseUrl}`);
            return response.data || [];
        } catch (e) {
            NotifierService.showError(GameMessages.LOAD_GAMES_ERROR);
            throw e;
        }
    },
    pokedex: async (version: string): Promise<GameDexEntry[]> => {
        try {
            const response = await apiAxiosInstance.get(`${baseUrl}/${version}/pokedex`);
            return response.data || [];
        } catch (e) {
            NotifierService.showError(GameMessages.LOAD_DEX_ERROR);
            throw e;
        }
    },
    compare: async (versions: string[]): Promise<GameComparison> => {
        try {
            const response = await apiAxiosInstance.get(`${baseUrl}/compare`, {
                params: {versions: versions.join(',')},
            });
            return response.data;
        } catch (e) {
            NotifierService.showError(GameMessages.LOAD_COMPARISON_ERROR);
            throw e;
        }
    },
    setCaught: (version: string, pokemonId: number, caught: boolean) =>
        apiAxiosInstance.patch(`${baseUrl}/${version}/pokedex/${pokemonId}`, {caught}),
};
