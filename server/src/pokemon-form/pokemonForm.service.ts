import { Result } from '@consus/node-core';
import { logger } from '../core/logger';
import { PokemonFormModel } from './pokemonForm.model';
import { getAllPokemonData, getPokemonForm } from '../pokemon/api/pokemonApi.service';

const ACTION = 'POKEMON_FORM_SYNC';

const getIdFromUrl = (url: string): number => {
    return Number(url.split('/').reverse()[1]);
}

export const syncPokemonForms = async (): Promise<{ synced: number }> => {
    logger.info('[PokemonForm] Starting sync from PokeAPI...', { action: ACTION, result: Result.IN_PROGRESS });

    const allPokemon = await getAllPokemonData();

    const rawForms = allPokemon
        .filter(pokemon => pokemon.forms.length > 1)
        .flatMap(pokemon =>
            pokemon.forms
                .filter(form => form.name !== pokemon.name)
                .map(form => ({
                    id: getIdFromUrl(form.url),
                    name: form.name,
                    pokemonId: pokemon.id,
                    pokemonName: pokemon.name,
                }))
        );

    logger.info(`[PokemonForm] Found ${rawForms.length} forms, fetching form_order from PokeAPI...`, { action: ACTION, result: Result.IN_PROGRESS });

    const forms = await Promise.all(rawForms.map(async (form) => {
        try {
            const formData = await getPokemonForm(form.id);
            return { ...form, order: formData.form_order };
        } catch (e) {
            return { ...form, order: null };
        }
    }));

    const bulkOps = forms.map(form => ({
        updateOne: {
            filter: { id: form.id },
            update: { $set: { id: form.id, name: form.name, pokemonId: form.pokemonId, pokemonName: form.pokemonName, order: form.order } },
            upsert: true,
        },
    }));

    if (bulkOps.length > 0) {
        await PokemonFormModel.bulkWrite(bulkOps);
    }

    logger.info(`[PokemonForm] Sync completed. ${forms.length} forms synced.`, { action: ACTION, result: Result.SUCCESS });
    return { synced: forms.length };
};
