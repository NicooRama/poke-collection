import cron from "node-cron";
import {logger} from "../../core/logger";
import {syncGoCatalog} from "./goCatalog.sync";

/** Lunes 06:00, hora de Argentina. */
export const GO_CATALOG_CRON = '0 6 * * 1';

/**
 * Programa la sincronización semanal del catálogo de GO. Corre dentro del
 * server (el contenedor `poke-collection-app`); si hubiera más de una
 * instancia, el lock de `goCatalogSyncs` evita que corran dos a la vez.
 */
export const scheduleGoCatalogSync = () => {
    cron.schedule(GO_CATALOG_CRON, () => {
        syncGoCatalog('cron').catch(error => logger.error('Go catalog cron failed', {action: 'GO_CATALOG_SYNC', error}));
    }, {timezone: 'America/Argentina/Buenos_Aires'});
};
