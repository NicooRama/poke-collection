import cron from "node-cron";
import mongoose from "mongoose";
import {logger} from "../../core/logger";
import {Result} from "@consus/node-core";
import {syncGoCatalog} from "./goCatalog.sync";
import {GoPokemonModel} from "./goCollection.model";

/** Lunes 06:00, hora de Argentina. */
export const GO_CATALOG_CRON = '0 6 * * 1';

/**
 * Si el catálogo guardado es de antes de que se guardaran las evoluciones
 * (`evolvesTo`), las familias no se pueden separar por línea (Wooper de Paldea
 * quedaría junto con Wooper), y sin `rarity` no anda el filtro de legendarios:
 * sincroniza al arrancar en vez de esperar al lunes.
 */
const syncIfCatalogOutdated = async () => {
    const [active, withEvolutions, withRarity] = await Promise.all([
        GoPokemonModel.exists({active: true}),
        GoPokemonModel.exists({active: true, evolvesTo: {$exists: true}}),
        GoPokemonModel.exists({active: true, rarity: {$ne: null}}),
    ]);
    if (!active || (withEvolutions && withRarity)) return;
    logger.info('Go catalog without evolutions or rarity: syncing on startup', {action: 'GO_CATALOG_SYNC', result: Result.IN_PROGRESS});
    await syncGoCatalog('cron');
};

/**
 * Programa la sincronización semanal del catálogo de GO. Corre dentro del
 * server (el contenedor `poke-collection-app`); si hubiera más de una
 * instancia, el lock de `goCatalogSyncs` evita que corran dos a la vez.
 */
export const scheduleGoCatalogSync = () => {
    cron.schedule(GO_CATALOG_CRON, () => {
        syncGoCatalog('cron').catch(error => logger.error('Go catalog cron failed', {action: 'GO_CATALOG_SYNC', error}));
    }, {timezone: 'America/Argentina/Buenos_Aires'});
    const startupSync = () => syncIfCatalogOutdated().catch(error => logger.error('Go catalog startup sync failed', {action: 'GO_CATALOG_SYNC', error}));
    if (mongoose.connection.readyState === 1) startupSync();
    else mongoose.connection.once('open', startupSync);
};
