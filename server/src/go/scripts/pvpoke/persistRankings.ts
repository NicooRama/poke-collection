//https://pvpoke.com/data/rankings/all/overall/rankings-1500.json?v=1.31.10.4

import {ApiLogger, Result} from "@consus/node-core";
import {League} from "../../pvpInfo/pvpInfo.interface";
import {PvpokeAdapter} from "../../providers/pvpoke/pvpoke.adapter";
import axios from "axios";
import {PvpokePokemon} from "../../providers/pvpoke/pvpoke.interface";
import {findPokemonByName} from "../../../pokemon/api/pokemonApi.service";
import {PvpInfoService} from "../../pvpInfo/pvpInfo.service";
import {Pokemon} from "../../../pokemon/pokemon.interface";
import {connectToMongo, disconnectFromMongo} from "../../../core/mongo";

const version = '1.32.5.9';

const endpoint = (cp: string | number) => `https://pvpoke.com/data/rankings/all/overall/rankings-${cp}.json?v=${version}`;

const logger = new ApiLogger();

export const main = async () => {
    await connectToMongo();

    const action = 'PERSIST_PVP_INFO';
    logger.info('Starting script to persist base pvp info', {action, result: Result.IN_PROGRESS});
    const leagues: League[] = Object.values(League);
    for (const league of leagues) {
        logger.info(`Starting to persist [${league}] league`, {action, result: Result.IN_PROGRESS});
        const cp = PvpokeAdapter.getCpFromLeague(league);
        logger.info(`Fetching rankings for ${league} league`, {action, result: Result.IN_PROGRESS});
        let response;
        try {
            response = await axios.get(endpoint(cp));
        } catch (e) {
            logger.error(`Error fetching rankings for [${league}] league`, {action, error: e});
            continue;
        }
        const data: PvpokePokemon[] = response.data;

        //TODO: agregar mas logs
        for (let i = 0; i < data.length; i++) {
            const pokemon = data[i];
            const pokemonName = PvpokeAdapter.getShadowPokemonName(pokemon.speciesId);
            const shadow = PvpokeAdapter.isShadow(pokemon.speciesId);
            let savedPokemon: Pokemon;
            try {
                logger.info(`Looking for [${pokemon.speciesId}] pokemon`, {action, result: Result.IN_PROGRESS});
                savedPokemon = await findPokemonByName(pokemonName);
            } catch(e) {
                logger.error(`Error found looking for [${pokemon.speciesId}] pokemon`, {action: action, error: e});
                continue;
            }
            const leagueRanking = {
                league,
                ranking: i +1,
                rating: pokemon.rating,
                score: pokemon.score,
                perfectIVs: {
                    atk: undefined,
                    def: undefined,
                    hp: undefined,
                }
            }
            try {
                logger.info(`Trying to persist pvp info of [${pokemon.speciesId}] pokemon`, {action, result: Result.IN_PROGRESS});
                await PvpInfoService.save(savedPokemon.id, shadow, leagueRanking);
            } catch (e) {
                logger.error(`Error trying to persist pvp info of [${pokemon.speciesId}] pokemon`, {action, error: e});
            }
        }
        logger.info(`Finished to persist [${league}] league`, {action, result: Result.SUCCESS});
    }
    logger.info('Script to persist base pvp info finished', {action, result: Result.SUCCESS});
    await disconnectFromMongo();
}

main();
