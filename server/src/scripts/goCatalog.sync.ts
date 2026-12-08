import mongoose from "mongoose";
import {scriptMongoUri} from "./scriptMongoUri";
import {syncGoCatalog} from "../go/collection/goCatalog.sync";

/**
 * Corre a mano la sincronización del catálogo de Pokémon GO (la misma que el
 * cron de los lunes). Sirve para la carga inicial en local.
 *
 *   npx ts-node ./src/scripts/goCatalog.sync.ts [--local]
 *
 * Usa el `MONGO_URI` de `server/.env.production`. Con `--local`, el del `.env`.
 *
 * Contra prod no copia las imágenes de los fondos al storage: el storage de
 * prod solo se alcanza desde el contenedor. Quedan las URLs de Bulbapedia y el
 * cron (o el botón "Sincronizar catálogo" de la app) las copia después.
 */
const main = async () => {
    const local = process.argv.includes('--local');
    await mongoose.connect(scriptMongoUri());
    console.log(`Sincronizando el catálogo de GO en ${mongoose.connection.db.databaseName}...`);

    const result = await syncGoCatalog('script', {storeImages: local});
    if (!result) {
        console.log('Ya hay una sincronización en curso. Probá de nuevo en unos minutos.');
    } else {
        console.log(JSON.stringify(result.counts, null, 2));
        result.warnings.forEach(warning => console.log(`  ! ${warning}`));
    }

    await mongoose.disconnect();
    process.exit(0);
};

main().catch(error => {
    console.error(error);
    process.exit(1);
});
