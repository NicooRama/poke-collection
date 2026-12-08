import mongoose from "mongoose";
import {scriptMongoUri} from "./scriptMongoUri";
import {getAllPokemonData} from "../pokemon/api/pokemonApi.service";
import {CollectionModel} from "../collection/collection.model";
import {PokemonFromCollectionModel} from "../collection/pokemon/pokemonFromCollection.model";
import {GoCollectionStateModel, GoCostumeModel, GoPokemonModel, GoSlotStatus} from "../go/collection/goCollection.model";

/**
 * Importa a la colección de Pokémon GO lo que un usuario ya marcó en sus
 * colecciones de GO de siempre ("Pokemon GO", "Shadow GO", "Dynamax GO"...).
 * Las colecciones viejas no se tocan.
 *
 *   npx ts-node ./src/scripts/goCollection.import.ts <userId> [--collections=<id>,<id>] [--apply] [--local]
 *
 * - `userId`: el de las colecciones (en prod, el `sub` de Auth0 si ya migraste).
 * - Sin `--collections` usa las colecciones del usuario con "go" en el nombre,
 *   salvo las de Home (son los que ya pasaste a Home).
 * - Por defecto solo muestra lo que haría. `--apply` lo escribe.
 * - Usa el `MONGO_URI` de `server/.env.production`. Con `--local`, el del `.env`.
 * - Necesita el catálogo cargado (`goCatalog.sync.ts` o el cron).
 *
 * Qué se mapea:
 * - Estado del registro → `normal` o `shiny` (según su variante). En una
 *   colección `dynamax`, a `dynamax`/`gmax`; en una `shadow`, se ignora.
 * - Variantes `shadow`/`purified` → esas casillas, con `:shiny` si el registro es shiny.
 * - Variantes `lucky`/`hundo`/`xxl`/`xxs` → esas casillas.
 * - Entradas de mega (charizard-mega-x) → `mega:<KEY>` (`:shiny` si es shiny); de gigamax (`-gmax`) → `gmax`.
 * - `owned`/`perfect` → "la tengo"; `shipped` → "en camino". Nunca baja un
 *   estado: si ya estaba "la tengo", un "en camino" no lo pisa.
 */

const STATUS: Record<string, GoSlotStatus> = {owned: 'owned', perfect: 'owned', shipped: 'transfer'};
const RANK: Record<string, number> = {transfer: 1, owned: 2};
const SIMPLE_VARIANTS = ['lucky', 'hundo', 'xxl', 'xxs'];

const main = async () => {
    const args = process.argv.slice(2);
    const userId = args.find(arg => !arg.startsWith('--'));
    const apply = args.includes('--apply');
    const collectionsArg = args.find(arg => arg.startsWith('--collections='));
    if (!userId) {
        console.error('Uso: npx ts-node ./src/scripts/goCollection.import.ts <userId> [--collections=<id>,<id>] [--apply] [--local]');
        process.exit(1);
    }

    await mongoose.connect(scriptMongoUri());
    console.log(`${apply ? 'Importando' : 'Simulando (sin --apply)'} en ${mongoose.connection.db.databaseName} para ${userId}`);

    const pokemons: any[] = await GoPokemonModel.find({active: true}).sort({order: 1}).lean();
    if (!pokemons.length) {
        console.error('El catálogo de GO está vacío: corré primero goCatalog.sync.ts.');
        process.exit(1);
    }
    const byKey = new Map(pokemons.map(pokemon => [pokemon.key, pokemon]));
    const byPokeApiId = new Map<number, any>();
    pokemons.filter(pokemon => pokemon.kind === 'regional' || pokemon.kind === 'form')
        .forEach(pokemon => pokemon.pokemonId && !byPokeApiId.has(pokemon.pokemonId) && byPokeApiId.set(pokemon.pokemonId, pokemon));
    const speciesKey = (dexNr: number) => {
        const base = pokemons.find(pokemon => pokemon.dexNr === dexNr && pokemon.kind === 'base')
            || pokemons.find(pokemon => pokemon.dexNr === dexNr);
        return base?.key;
    };
    const appPokemons = new Map<number, any>((await getAllPokemonData()).map((pokemon: any) => [Number(pokemon.id), pokemon]));
    const costumeKeys = new Set((await GoCostumeModel.find({active: true}, {key: 1}).lean()).map((costume: any) => costume.key));

    const collections: any[] = collectionsArg
        ? await CollectionModel.find({_id: {$in: collectionsArg.split('=')[1].split(',')}, userId}).lean()
        : (await CollectionModel.find({userId, name: /go/i}).lean()).filter((collection: any) => !/home/i.test(collection.name));
    if (!collections.length) {
        console.error('No se encontraron colecciones de GO para ese usuario.');
        process.exit(1);
    }

    /** El pokémon del catálogo y, si el registro es de una mega o un gigamax, esa casilla. */
    const resolve = (record: any): { key?: string, special?: string } => {
        const app = appPokemons.get(Number(record.id));
        const name: string = app?.name || '';
        const species = app?.specieId || record.id;

        const mega = name.match(/^(.*)-mega(?:-(x|y))?$/);
        if (mega) {
            const key = speciesKey(species);
            const megaKey = `${key}_MEGA${mega[2] ? `_${mega[2].toUpperCase()}` : ''}`;
            return {key, special: byKey.get(key)?.megas.some((item: any) => item.key === megaKey) ? `mega:${megaKey}` : 'missing'};
        }
        if (name.endsWith('-gmax')) {
            const formBase = appPokemons.get(Number(record.id)) && [...byPokeApiId.values()].find(pokemon => toAppName(pokemon) === name.replace(/-gmax$/, ''));
            return {key: formBase?.key || speciesKey(species), special: 'gmax'};
        }

        let key = Number(record.id) === species ? speciesKey(species) : byPokeApiId.get(Number(record.id))?.key;
        /* Formas guardadas por nombre (scatterbug-marine) que en GO son su propia tarjeta. */
        if (record.form) {
            const formKey = record.form.toUpperCase().replace(/-/g, '_');
            if (byKey.has(formKey)) key = formKey;
        }
        if (!key) key = speciesKey(species);
        if (key && record.gender === 'female' && byKey.has(`${key}_FEMALE`)) key = `${key}_FEMALE`;
        return {key};
    };

    const isValid = (pokemon: any, slot: string) => {
        const [type, value] = slot.split(':');
        if (type === 'lucky') return pokemon.lucky;
        if (type === 'gmax') return !!pokemon.gmax;
        if (type === 'dynamax') return pokemon.dynamax;
        if (type === 'shadow' || type === 'purified') return pokemon.shadow;
        if (type === 'mega') return pokemon.megas.some((mega: any) => mega.key === value);
        if (type === 'costume') return costumeKeys.has(`${pokemon.key}:${value}`);
        return true;
    };

    const wanted = new Map<string, Record<string, GoSlotStatus>>();
    const report = {records: 0, slots: 0, unresolved: 0, notInGo: 0, perCollection: {} as Record<string, number>};
    const notInGo = new Set<string>();
    const unresolved = new Set<string>();
    const add = (key: string, slot: string, status: GoSlotStatus) => {
        const pokemon = byKey.get(key);
        if (!pokemon || !isValid(pokemon, slot)) {
            report.notInGo++;
            notInGo.add(`${key}/${slot}`);
            return;
        }
        const slots = wanted.get(key) || {};
        if (!slots[slot] || RANK[status] > RANK[slots[slot]]) slots[slot] = status;
        wanted.set(key, slots);
        report.slots++;
    };

    for (const collection of collections) {
        const records: any[] = await PokemonFromCollectionModel.find({userId, collectionId: String(collection._id)}).lean();
        report.perCollection[`${collection.name} (${collection.type || 'normal'})`] = records.length;
        for (const record of records) {
            report.records++;
            const {key, special} = resolve(record);
            if (!key || special === 'missing') {
                report.unresolved++;
                unresolved.add(`${appPokemons.get(Number(record.id))?.name || record.id}${record.form ? ` (${record.form})` : ''}`);
                continue;
            }
            const shiny = record.variant === 'shiny' ? ':shiny' : '';
            const status = STATUS[record.status];
            const variants = record.variants || {};

            if (special?.startsWith('mega:')) {
                if (status) add(key, `${special}${shiny}`, status);
                continue;
            }
            if (collection.type === 'dynamax' || special === 'gmax') {
                if (status) add(key, `${special === 'gmax' ? 'gmax' : 'dynamax'}${shiny}`, status);
                continue;
            }
            if (collection.type !== 'shadow' && status) add(key, record.variant === 'shiny' ? 'shiny' : 'normal', status);
            ['shadow', 'purified'].forEach(type => {
                const variantStatus = STATUS[variants[type]];
                if (variantStatus) add(key, `${type}${shiny}`, variantStatus);
            });
            if (collection.type !== 'shadow') {
                SIMPLE_VARIANTS.forEach(type => {
                    const variantStatus = STATUS[variants[type]];
                    if (variantStatus) add(key, type, variantStatus);
                });
            }
        }
    }

    /* Merge con lo que el usuario ya tenga en la sección nueva: nunca baja un estado. */
    const existing = new Map<string, any>((await GoCollectionStateModel.find({userId}).lean()).map((state: any) => [state.pokemonKey, state.slots || {}]));
    let changes = 0;
    const operations: any[] = [];
    wanted.forEach((slots, pokemonKey) => {
        const current = existing.get(pokemonKey) || {};
        const set: Record<string, GoSlotStatus> = {};
        Object.entries(slots).forEach(([slot, status]) => {
            if (!current[slot] || RANK[status] > RANK[current[slot]]) set[`slots.${slot}`] = status;
        });
        if (!Object.keys(set).length) return;
        changes += Object.keys(set).length;
        operations.push({updateOne: {filter: {userId, pokemonKey}, update: {$set: set, $setOnInsert: {userId, pokemonKey}}, upsert: true}});
    });

    console.log('Colecciones:', JSON.stringify(report.perCollection, null, 2));
    console.log(`Registros leídos: ${report.records}`);
    console.log(`Casillas a marcar: ${report.slots} (en ${wanted.size} pokémon); cambian respecto de lo actual: ${changes}`);
    console.log(`Registros sin pokémon en el catálogo de GO: ${report.unresolved}${unresolved.size ? `: ${[...unresolved].join(', ')}` : ''}`);
    /* Una casilla que el catálogo dice que no existe (p. ej. un shadow que no
       está en la tabla de shadows) no se importa: para recuperarla, agregá el
       pokémon a esa tabla, sincronizá y volvé a correr el import. */
    console.log(`Casillas que no existen en GO según el catálogo (no se importan): ${report.notInGo}${notInGo.size ? `: ${[...notInGo].join(', ')}` : ''}`);

    if (apply && operations.length) {
        await GoCollectionStateModel.bulkWrite(operations);
        console.log(`Escritos ${operations.length} pokémon.`);
    }

    await mongoose.disconnect();
    process.exit(0);
};

/** GO formId → nombre de PokeAPI, para los gigamax de formas (Toxtricity). */
const toAppName = (pokemon: any) => String(pokemon.formId).toLowerCase().replace(/_/g, '-');

main().catch(error => {
    console.error(error);
    process.exit(1);
});
