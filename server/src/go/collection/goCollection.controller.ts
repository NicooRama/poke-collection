import {Response, NextFunction} from "express";
import {ApiError, LoggedRequest, UserRequest} from "@consus/node-core";

type Req = UserRequest & LoggedRequest;
import {logger} from "../../core/logger";
import {GoBackgroundModel, GoCollectionStateModel, GoCostumeModel, GoPokemonModel} from "./goCollection.model";
import {lastGoCatalogSync, syncGoCatalog} from "./goCatalog.sync";
import {buildGoFamilies} from "./goFamily";

const CATALOG_FIELDS = '-_id -__v -active -syncedAt';

/**
 * Todo el catálogo activo de una vez: son ~1450 pokémon, 330 disfraces y 80
 * fondos (unos 150 KB comprimidos). El cliente filtra, busca y cuenta en
 * memoria, sin ida y vuelta por cada cambio de vista.
 */
const catalog = async (req: Req, res: Response, next: NextFunction) => {
    try {
        const [pokemons, costumes, backgrounds, lastSync] = await Promise.all([
            GoPokemonModel.find({active: true}).select(CATALOG_FIELDS).sort({order: 1}).lean(),
            GoCostumeModel.find({active: true}).select(CATALOG_FIELDS).sort({dexNr: 1, order: 1}).lean(),
            GoBackgroundModel.find({active: true}).select(`${CATALOG_FIELDS} -sourceImage -imageStored`).sort({kind: 1, order: 1}).lean(),
            lastGoCatalogSync(),
        ]);
        res.json({
            pokemons,
            costumes,
            backgrounds,
            lastSync: lastSync ? {status: lastSync.status, startedAt: lastSync.startedAt, finishedAt: lastSync.finishedAt, counts: lastSync.counts, warnings: lastSync.warnings?.length || 0, error: lastSync.error} : null,
        });
    } catch (error) {
        logger.error('Error loading go catalog', {req, error});
        next(error);
    }
};

/** Los estados del usuario: solo los pokémon que tienen algo marcado. */
const states = async (req: Req, res: Response, next: NextFunction) => {
    try {
        const found = await GoCollectionStateModel.find({userId: req.user._id}).select('-_id pokemonKey slots').lean();
        res.json(found);
    } catch (error) {
        logger.error('Error loading go collection states', {req, error});
        next(error);
    }
};

const HUNDO_FIELDS = '-_id key name nameEs dexNr kind region familyId evolvesTo image order';

/** Minúsculas y sin tildes: "Flabébé" y "flabebe" son el mismo pokémon. */
const normalizeName = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

/**
 * El pokémon al que se refiere `name`: primero un nombre exacto (en inglés o en
 * castellano), después uno que empiece así, uno que lo contenga, uno igual sin
 * signos ("farfetchd" → "Farfetch'd") y por último
 * uno que tenga todas sus palabras (sin "de"), así "vulpix de alola" encuentra
 * "Vulpix (Alola)". En cada nivel gana el primero del orden del catálogo, así
 * "vulpix" es la especie y no la forma de Alola.
 */
const findByName = <T extends { name?: string, nameEs?: string }>(pokemons: T[], name: string): T | undefined => {
    const query = normalizeName(name);
    const names = (pokemon: T) => [pokemon.name, pokemon.nameEs].filter(Boolean).map(value => normalizeName(value as string));
    return pokemons.find(pokemon => names(pokemon).includes(query))
        || pokemons.find(pokemon => names(pokemon).some(value => value.startsWith(query)))
        || pokemons.find(pokemon => names(pokemon).some(value => value.includes(query)))
        || pokemons.find(pokemon => names(pokemon).some(value => compact(value) === compact(query)))
        || pokemons.find(pokemon => names(pokemon).some(value => {
            const nameWords = words(value);
            const queryWords = words(query);
            return queryWords.length > 0 && queryWords.every(word => nameWords.includes(word));
        }));
};

/** Sin signos ni espacios: "farfetch'd" → "farfetchd", "mr. mime" → "mrmime". */
const compact = (value: string) => value.replace(/[^a-z0-9]+/g, '');

/** Las palabras de un nombre normalizado, sin signos ni "de": "vulpix (alola)" → ["vulpix", "alola"]. */
const words = (value: string) => value.split(/[^a-z0-9]+/).filter(word => word && word !== 'de');

/**
 * Los 100% de toda la familia evolutiva de un pokémon (por `name` o por `key`),
 * cada uno con su estado: `owned`, `transfer` (en camino) o `null` (falta).
 *
 * Las especies con diferencia de género tienen además su hembra (`<KEY>_FEMALE`,
 * `kind: 'female'`) con casilla de 100% propia: va en la familia, justo después
 * del macho. El nombre se resuelve sin ellas, así "pikachu" es el macho. Si el
 * pokémon no tiene `familyId` la familia es su número de pokédex. Cada forma de
 * la primera etapa arranca su propia línea (ver `buildGoFamilies`): Vulpix de
 * Alola trae solo a Ninetales de Alola, Unown A solo a Unown A; Raichu de Alola
 * va con Pikachu. Las otras líneas de la misma cadena vienen en `otherLines`
 * (el primero de cada una). Lo usa el
 * MCP, por eso acepta api key.
 */
const hundoFamily = async (req: Req, res: Response, next: NextFunction) => {
    const name = typeof req.query.name === 'string' ? req.query.name : '';
    const key = typeof req.query.key === 'string' ? req.query.key : '';
    if (!name.trim() && !key.trim()) return next(new ApiError(400, 'Falta `name` o `key`', 'Bad Request'));
    try {
        const pokemons = await GoPokemonModel.find({active: true}).select(HUNDO_FIELDS).sort({order: 1}).lean();
        const anchor = key
            ? pokemons.find(pokemon => pokemon.key === key)
            : findByName(pokemons.filter(pokemon => pokemon.kind !== 'female'), name);
        if (!anchor) {
            res.json({anchor: null, pokemons: [], summary: {total: 0, owned: 0, transfer: 0, missing: 0}, otherLines: []});
            return;
        }

        const families = buildGoFamilies(pokemons);
        const familyKeys = new Set(families.members.get(families.familyOf.get(anchor.key)!) || [anchor.key]);
        const family = pokemons.filter(pokemon => familyKeys.has(pokemon.key));
        /* Las otras líneas de la misma cadena (Vulpix de Alola si se pidió Vulpix, Unown B si se
           pidió Unown A): el primero de cada una, para buscarla por nombre. */
        const otherLines = families.lineRootsOf(anchor.key)
            .filter(key => !familyKeys.has(key))
            .map(key => pokemons.find(pokemon => pokemon.key === key)!)
            .map(pokemon => ({key: pokemon.key, name: pokemon.name, nameEs: pokemon.nameEs}));
        const states = await GoCollectionStateModel
            .find({userId: req.user._id, pokemonKey: {$in: family.map(pokemon => pokemon.key)}})
            .select('-_id pokemonKey slots.hundo')
            .lean();
        const hundoByKey = new Map(states.map(state => [state.pokemonKey, state.slots?.hundo || null]));

        /* La hembra va pegada a su macho, como en la grilla. */
        const position = (pokemon: { key: string, order: number }) => {
            const male = pokemon.key.endsWith('_FEMALE') ? family.find(item => item.key === pokemon.key.replace(/_FEMALE$/, '')) : undefined;
            return male ? male.order + 0.5 : pokemon.order;
        };
        const result = [...family].sort((a, b) => position(a) - position(b)).map(pokemon => ({
            key: pokemon.key,
            name: pokemon.name,
            nameEs: pokemon.nameEs,
            dexNr: pokemon.dexNr,
            kind: pokemon.kind,
            gender: pokemon.kind === 'female' ? 'female' : undefined,
            image: pokemon.image,
            hundo: hundoByKey.get(pokemon.key) || null,
        }));
        const count = (status: string | null) => result.filter(pokemon => pokemon.hundo === status).length;
        res.json({
            anchor: {key: anchor.key, name: anchor.name, nameEs: anchor.nameEs},
            pokemons: result,
            summary: {total: result.length, owned: count('owned'), transfer: count('transfer'), missing: count(null)},
            otherLines: [...otherLines.values()],
        });
    } catch (error) {
        logger.error('Error loading go hundo family', {req, error});
        next(error);
    }
};

/** Las casillas que resume `familyStatus`: las que no dependen del pokémon (todos las tienen). */
const FAMILY_STATUS_SLOTS = ['hundo', 'xxl', 'xxs'] as const;

/**
 * Por familia (ver `buildGoFamilies`: las líneas regionales y las formas de la
 * primera etapa van aparte), cuántos tiene el usuario en cada casilla de `FAMILY_STATUS_SLOTS`.
 * `transfer` (en camino) cuenta como que la tiene. Lo consume golbat-webhook
 * con api key para pintar los spawns del mapa:
 * `{families: [{hundo: {owned, total}, xxl, xxs}], byKey: {VULPIX_ALOLA: 3}, byDex: {37: 2}}`,
 * donde `byKey` y `byDex` son índices de `families` (`byDex` = la tarjeta por
 * defecto de la especie, para formas que no están en el catálogo, como los disfraces).
 */
const familyStatus = async (req: Req, res: Response, next: NextFunction) => {
    try {
        const [pokemons, states] = await Promise.all([
            GoPokemonModel.find({active: true}).select('-_id key dexNr kind region familyId evolvesTo order').sort({order: 1}).lean(),
            GoCollectionStateModel.find({userId: req.user._id}).select('-_id pokemonKey slots').lean(),
        ]);
        const slotsByKey = new Map(states.map(state => [state.pokemonKey, state.slots || {}]));
        const {familyOf, members} = buildGoFamilies(pokemons);

        type Counts = Record<typeof FAMILY_STATUS_SLOTS[number], { owned: number, total: number }>;
        const families: Counts[] = [];
        const indexByFamily = new Map<string, number>();
        const byKey: Record<string, number> = {};
        const byDex: Record<number, number> = {};

        /* Las familias se superponen (Mothim está en las de los tres Burmy): se cuentan sobre sus miembros. */
        for (const pokemon of pokemons) {
            const family = familyOf.get(pokemon.key)!;
            let index = indexByFamily.get(family);
            if (index === undefined) {
                const counts = Object.fromEntries(FAMILY_STATUS_SLOTS.map(slot => [slot, {owned: 0, total: 0}])) as Counts;
                for (const member of members.get(family) || [pokemon.key]) {
                    const slots = slotsByKey.get(member) || {};
                    for (const slot of FAMILY_STATUS_SLOTS) {
                        counts[slot].total++;
                        if (slots[slot]) counts[slot].owned++;
                    }
                }
                index = families.push(counts) - 1;
                indexByFamily.set(family, index);
            }
            byKey[pokemon.key] = index;
        }
        /* La tarjeta por defecto de cada especie: la primera (por orden) que no sea regional ni hembra. */
        for (const pokemon of pokemons) {
            if (pokemon.kind === 'regional' || pokemon.kind === 'female') continue;
            byDex[pokemon.dexNr] ??= byKey[pokemon.key];
        }
        for (const pokemon of pokemons) byDex[pokemon.dexNr] ??= byKey[pokemon.key];

        res.json({slots: FAMILY_STATUS_SLOTS, families, byKey, byDex});
    } catch (error) {
        logger.error('Error loading go family status', {req, error});
        next(error);
    }
};

/** Una casilla válida para ese pokémon, según el catálogo. */
const isValidSlot = async (pokemon: any, slot: string): Promise<boolean> => {
    const [type, value, shiny] = slot.split(':');
    switch (type) {
        case 'normal': case 'shiny': case 'hundo': case 'xxl': case 'xxs':
            return !value;
        case 'lucky':
            return !value && pokemon.lucky;
        case 'gmax':
            return (!value || value === 'shiny') && !!pokemon.gmax;
        case 'dynamax':
            return (!value || value === 'shiny') && pokemon.dynamax;
        case 'shadow': case 'purified':
            return (!value || value === 'shiny') && pokemon.shadow;
        case 'mega':
            return (!shiny || shiny === 'shiny') && pokemon.megas.some((mega: any) => mega.key === value);
        case 'costume':
            return (!shiny || shiny === 'shiny') && !!(await GoCostumeModel.exists({key: `${pokemon.key}:${value}`}));
        case 'bg': {
            if (shiny && shiny !== 'shiny') return false;
            const background = await GoBackgroundModel.findOne({key: value}, {eligible: 1}).lean();
            /* Macho y hembra comparten fondos (igual que en `buildCatalogIndex` del
               cliente): Bulbapedia casi siempre lista solo la especie. */
            const keys = pokemon.key.endsWith('_FEMALE')
                ? [pokemon.key, pokemon.key.replace(/_FEMALE$/, '')]
                : [pokemon.key, `${pokemon.key}_FEMALE`];
            const eligible = background?.eligible.filter((item: any) => keys.includes(item.pokemonKey)) || [];
            return eligible.length > 0 && (!shiny || eligible.some((item: any) => item.shiny));
        }
        default:
            return false;
    }
};

/** Marca una casilla: `owned`, `transfer` (en camino) o `pending` (la borra). */
const updateSlot = async (req: Req, res: Response, next: NextFunction) => {
    const {pokemonKey} = req.params;
    const {slot, status} = req.body;
    try {
        const pokemon = await GoPokemonModel.findOne({key: pokemonKey}).lean();
        if (!pokemon) return next(new ApiError(404, 'Pokémon no encontrado en el catálogo de GO', 'Not Found'));
        if (!(await isValidSlot(pokemon, slot))) return next(new ApiError(400, `La casilla ${slot} no existe para ${pokemon.name}`, 'Bad Request'));

        const field = `slots.${slot}`;
        const update = status === 'pending' ? {$unset: {[field]: ''}} : {$set: {[field]: status}};
        const state = await GoCollectionStateModel.findOneAndUpdate(
            {userId: req.user._id, pokemonKey},
            {...update, $setOnInsert: {userId: req.user._id, pokemonKey}},
            {upsert: true, new: true, projection: {_id: 0, pokemonKey: 1, slots: 1}},
        ).lean();
        res.json(state);
    } catch (error) {
        logger.error('Error updating go collection slot', {req, error});
        next(error);
    }
};

/** Corre la sincronización en segundo plano: tarda de uno a varios minutos. */
const sync = async (req: Req, res: Response) => {
    syncGoCatalog('manual').catch(error => logger.error('Manual go catalog sync failed', {req, error}));
    res.status(202).json({started: true});
};

export const goCollectionController = {catalog, states, hundoFamily, familyStatus, updateSlot, sync};
