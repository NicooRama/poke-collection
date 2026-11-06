import mongoose from "mongoose";
import {config} from "../core/config";

/**
 * Pasa los datos de un usuario de authapi (su `_id`, un ObjectId en string) a su
 * cuenta de Auth0 (el `sub`, p. ej. `google-oauth2|1088...`). Con Auth0 el
 * `userId` de lo que se guarda es el `sub`: sin migrar, el usuario entra y no ve
 * nada suyo (ni su rol de admin, ni sus api keys del MCP).
 *
 * Recorre TODAS las colecciones y cambia los documentos con `userId` igual al
 * viejo, así no se escapa ninguna colección nueva.
 *
 * Por defecto solo cuenta lo que cambiaría. Con `--apply` lo escribe.
 *
 *   npx ts-node ./src/scripts/auth0.migration.ts <idAuthapi> <subAuth0> [--apply]
 *
 * Usa el `MONGO_URI` del `.env` del server. Para prod, ponelo delante del comando
 * (`MONGO_URI=... npx ts-node ...`): dotenv no pisa lo que ya está definido.
 */
const main = async () => {
    const [oldUserId, newUserId] = process.argv.slice(2).filter(arg => !arg.startsWith('--'));
    const apply = process.argv.includes('--apply');
    if (!oldUserId || !newUserId) {
        console.error('Uso: npx ts-node ./src/scripts/auth0.migration.ts <idAuthapi> <subAuth0> [--apply]');
        process.exit(1);
    }

    await mongoose.connect(config.mongoUri as string);
    const db = mongoose.connection.db;
    console.log(`${apply ? 'Migrando' : 'Simulando (sin --apply)'} en ${db.databaseName}: ${oldUserId} -> ${newUserId}`);

    const collections = await db.listCollections({type: 'collection'}).toArray();
    let total = 0;
    for (const {name} of collections) {
        const collection = db.collection(name);
        const filter = {userId: oldUserId};
        const count = await collection.countDocuments(filter);
        if (!count) continue;
        total += count;
        if (apply) {
            const result = await collection.updateMany(filter, {$set: {userId: newUserId}});
            console.log(`  ${name}: ${result.modifiedCount} actualizados`);
        } else {
            console.log(`  ${name}: ${count} a actualizar`);
        }
    }
    console.log(`Total: ${total}`);

    await mongoose.disconnect();
};

main().catch(error => {
    console.error(error);
    process.exit(1);
});
