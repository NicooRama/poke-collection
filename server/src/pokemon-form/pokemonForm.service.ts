import { Result } from '@consus/node-core';
import { logger } from '../core/logger';
import { PokemonFormModel } from './pokemonForm.model';
import { getAllPokemonData } from '../pokemon/api/pokemonApi.service';

const ACTION = 'POKEMON_FORM_SYNC';

const getIdFromUrl = (url: string): number => {
    return Number(url.split('/').reverse()[1]);
}

export const syncPokemonForms = async (): Promise<{ synced: number }> => {
    logger.info('[PokemonForm] Starting sync from PokeAPI...', { action: ACTION, result: Result.IN_PROGRESS });

    const allPokemon = await getAllPokemonData();

    const forms = allPokemon
        .filter(pokemon => pokemon.forms.length > 1)
        .flatMap(pokemon =>
            pokemon.forms.map(form => ({
                id: getIdFromUrl(form.url),
                name: form.name,
            }))
        );

    logger.info(`[PokemonForm] Found ${forms.length} forms from ${allPokemon.filter(p => p.forms.length > 1).length} pokemon`, { action: ACTION, result: Result.IN_PROGRESS });

    const bulkOps = forms.map(form => ({
        updateOne: {
            filter: { id: form.id },
            update: { $set: { id: form.id, name: form.name } },
            upsert: true,
        },
    }));

    if (bulkOps.length > 0) {
        await PokemonFormModel.bulkWrite(bulkOps);
    }

    logger.info(`[PokemonForm] Sync completed. ${forms.length} forms synced.`, { action: ACTION, result: Result.SUCCESS });
    return { synced: forms.length };
};
