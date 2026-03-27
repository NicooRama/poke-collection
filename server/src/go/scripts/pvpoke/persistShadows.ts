import {ApiLogger, Result} from "@consus/node-core";
import data from './gamemaster.json';
import {PvpokeAdapter} from "../../providers/pvpoke/pvpoke.adapter";
import {findPokemonByName} from "../../../pokemon/api/pokemonApi.service";
import {ShadowPokemonService} from "../../shadow/shadowPokemon.service";
import {connectToMongo} from "../../../core/mongo";

const logger = new ApiLogger();

export const main = async () => {
    await connectToMongo();
    logger.info('Starting script to persist shadows', {action: 'PERSIST_SHADOWS', result: Result.IN_PROGRESS});
    const pvpokeShadows: string[] = data.shadowPokemon;
    for(const pvpokeShadow of pvpokeShadows) {
        logger.info(`Persisting shadow ${pvpokeShadow}`, {action: 'PERSIST_SHADOWS', result: Result.IN_PROGRESS})
        const shadowPokemon = PvpokeAdapter.getShadowPokemonName(pvpokeShadow);
        if(!shadowPokemon) {
            logger.info(`Shadow ${pvpokeShadow} could not or should not be persisted`, {action: 'PERSIST_SHADOWS', result: Result.IN_PROGRESS});
        }
        let pokemon;
        try {
            pokemon = await findPokemonByName(shadowPokemon);
        } catch(e) {
            logger.error(`Error found looking for ${pvpokeShadow} pokemon`, {action: 'PERSIST_SHADOWS', error: e});
            continue;
        }
        if(!pokemon) {
            logger.info(`Shadow ${pvpokeShadow} could not be found`, {action: 'PERSIST_SHADOWS', result: Result.IN_PROGRESS});
            continue;
        }
        await ShadowPokemonService.save({
            id: pokemon.id,
            number: pokemon.number,
            name: pokemon.name,
            region: pokemon.region,
        });
    }

    logger.info('Script to persist shadows finished', {action: 'PERSIST_SHADOWS', result: Result.SUCCESS});
}

main();
