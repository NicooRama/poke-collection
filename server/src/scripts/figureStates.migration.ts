import mongoose from "mongoose";
import {scriptMongoUri} from "./scriptMongoUri";

/**
 * Pasa a `figureStates` lo que cada usuario marcó en su copia de los grupos.
 *
 * Antes cada usuario tenía su propia copia del catálogo (grupos con `userId`)
 * con los estados adentro. Ahora el catálogo es uno solo (los grupos sin
 * `userId`) y por usuario se guarda solo el estado de cada figura. Solo se
 * migran las figuras que el usuario tocó (algo distinto del default).
 *
 * Por defecto solo cuenta. `--apply` escribe los estados (upsert: se puede
 * correr más de una vez). `--delete-copies` además borra las copias de los
 * grupos por usuario: hacelo recién cuando hayas verificado /pokes.
 *
 *   npx ts-node ./src/scripts/figureStates.migration.ts [--apply] [--delete-copies] [--local]
 *
 * Usa el `MONGO_URI` de `server/.env.production`. Con `--local`, el del `.env`.
 */
const FIELDS = ['status', 'isOriginal', 'isBootLeg', 'isVintage', 'withBox', 'providers', 'variants'];

const hasState = (figure: any) =>
    (figure.status && figure.status !== 'pending')
    || figure.isOriginal || figure.isBootLeg || figure.isVintage || figure.withBox
    || (figure.providers || []).length > 0
    || (figure.variants || []).some((variant: any) => variant?.status && variant.status !== 'pending');

const toState = (figure: any) => {
    const state: any = {};
    FIELDS.forEach((key) => {
        if (figure[key] === undefined || figure[key] === null) return;
        state[key] = key === 'variants'
            ? figure.variants
                .filter((variant: any) => variant?.variantId)
                .map((variant: any) => ({variantId: String(variant.variantId), status: variant.status}))
            : figure[key];
    });
    return state;
};

const main = async () => {
    const apply = process.argv.includes('--apply');
    const deleteCopies = process.argv.includes('--delete-copies');

    await mongoose.connect(scriptMongoUri());
    const db = mongoose.connection.db;
    const groups = db.collection('groups');
    const states = db.collection('figureStates');
    console.log(`${apply ? 'Migrando' : 'Simulando (sin --apply)'} en ${db.databaseName}`);

    const catalogNames = new Set<string>(
        (await groups.find({userId: {$exists: false}}).toArray()).flatMap((group: any) => group.pokemons.map((figure: any) => figure.name)),
    );

    const userIds = await groups.distinct('userId', {userId: {$exists: true, $ne: null}});
    let total = 0;
    for (const userId of userIds) {
        const figures = (await groups.find({userId}).toArray()).flatMap((group: any) => group.pokemons);
        const touched = figures.filter(hasState);
        const missing = touched.filter((figure: any) => !catalogNames.has(figure.name)).map((figure: any) => figure.name);
        total += touched.length;
        console.log(`  ${userId}: ${figures.length} figuras, ${touched.length} con estado${missing.length ? `, ${missing.length} fuera del catálogo: ${missing.join(', ')}` : ''}`);

        if (apply && touched.length) {
            await states.bulkWrite(touched.map((figure: any) => ({
                updateOne: {
                    filter: {userId, pokemonName: figure.name},
                    update: {$set: toState(figure)},
                    upsert: true,
                },
            })));
        }
    }
    console.log(`Total: ${total} estados de ${userIds.length} usuarios`);

    if (apply) {
        await states.createIndex({userId: 1, pokemonName: 1}, {unique: true});
    }
    if (apply && deleteCopies) {
        const result = await groups.deleteMany({userId: {$exists: true, $ne: null}});
        console.log(`Copias de grupos borradas: ${result.deletedCount}`);
    }

    await mongoose.disconnect();
};

main().catch(error => {
    console.error(error);
    process.exit(1);
});
