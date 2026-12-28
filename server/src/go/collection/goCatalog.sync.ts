import axios from "axios";
import {Result} from "@consus/node-core";
import {logger} from "../../core/logger";
import {getAllPokemonData} from "../../pokemon/api/pokemonApi.service";
import {ShadowPokemonModel} from "../shadow/shadowPokemon.model";
import {DynamaxPokemonModel} from "../dynamax/dynamaxPokemon.model";
import {GO_BACKGROUND_PATH, GO_COSTUME_PATH, storageService} from "../../shared/storage.service";
import {
    GoBackgroundModel,
    GoCatalogSync,
    GoCatalogSyncModel,
    GoCostumeModel,
    GoImageFingerprintModel,
    GoStoredImageModel,
    GoPokemonModel,
} from "./goCollection.model";
import {bufferToFingerprint, fingerprint, fingerprintToBuffer, matchCostumes} from "./goCostume.match";
import {detectBottomBand} from "./goBackground.image";
import {
    buildPokemons,
    inheritEvolutionShiny,
    normalizeCode,
    costumeFormKey,
    disambiguateCostumeNames,
    EventCostume,
    GoCostumeDraft,
    GoPokemonDraft,
    parseBackgrounds,
    parseEventCostumes,
    parseSpindaPatterns,
} from "./goCatalog.parse";

/*
 * Sincronización del catálogo de Pokémon GO. La corre el cron de los lunes
 * (goCatalog.cron.ts), un admin desde la API o el script
 * `scripts/goCatalog.sync.ts`.
 *
 * Es idempotente: hace upsert por `key`, marca `active: false` lo que dejó de
 * aparecer (no borra nada) y nunca toca los estados de los usuarios.
 */

const POKEDEX_URL = 'https://pokemon-go-api.github.io/pokemon-go-api/api/pokedex.json';
const BULBAPEDIA_API = 'https://bulbapedia.bulbagarden.net/w/api.php';
/* Bulbapedia pide identificarse; sin mail ni datos personales. */
const USER_AGENT = 'poke-collection-go-sync/1.0 (weekly catalog sync)';
/* Si una corrida quedó colgada (se cayó el server), a la hora se libera el lock. */
const LOCK_TIMEOUT_MS = 60 * 60 * 1000;

const http = axios.create({timeout: 60000, headers: {'User-Agent': USER_AGENT}});
const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Bulbapedia está detrás de Cloudflare, que rechaza (403) el cliente `https`
 * de Node —y con él a axios— por la huella de la conexión, aunque el
 * User-Agent sea el mismo. El `fetch` nativo (undici) pasa. Node 18+.
 */
const bulbapedia = async (params: Record<string, string>): Promise<any> => {
    const url = `${BULBAPEDIA_API}?${new URLSearchParams(params).toString()}`;
    const response = await (globalThis as any).fetch(url, {headers: {'User-Agent': USER_AGENT}});
    if (!response.ok) throw new Error(`Bulbapedia respondió ${response.status} para ${params.page || params.titles?.slice(0, 60)}`);
    return response.json();
};

const fetchWikitext = async (page: string): Promise<string> => {
    const data = await bulbapedia({action: 'parse', page, prop: 'wikitext', format: 'json'});
    const text = data?.parse?.wikitext?.['*'];
    if (!text) throw new Error(`Bulbapedia no devolvió la página ${page}`);
    return text;
};

/** Las URLs reales de los archivos, de a 50 por request como permite la API. */
const fetchImageUrls = async (files: string[]): Promise<Map<string, string>> => {
    const urls = new Map<string, string>();
    for (let i = 0; i < files.length; i += 50) {
        const titles = files.slice(i, i + 50).map(file => `File:${file}`).join('|');
        const data = await bulbapedia({action: 'query', titles, prop: 'imageinfo', iiprop: 'url', format: 'json'});
        Object.values<any>(data?.query?.pages || {}).forEach(page => {
            const url = page.imageinfo?.[0]?.url;
            if (url) urls.set(page.title.replace(/^File:/, '').replace(/_/g, ' '), url);
        });
        await sleep(500);
    }
    return urls;
};

/** Ids de las tablas de shadow y dynamax que mantenés desde la app. */
const buildContext = async () => {
    const appPokemons: any[] = await getAllPokemonData();
    const pokeApiIdsByName = new Map<string, number>(appPokemons.map(pokemon => [pokemon.name, Number(pokemon.id)]));
    const shadows = await ShadowPokemonModel.find({}, {id: 1}).lean();
    const dynamax = await DynamaxPokemonModel.find({}, {id: 1, name: 1, type: 1}).lean();

    /* Los gigamax de la tabla son entradas como `kingler-gmax`: vamos a la especie. */
    const gmaxDexNrs = new Set<number>();
    dynamax.filter((item: any) => item.type === 'gigantamax').forEach((item: any) => {
        const id = pokeApiIdsByName.get(String(item.name).replace(/-gmax$/, ''));
        if (id) gmaxDexNrs.add(id);
    });

    /* Cadena evolutiva por número de pokédex, para que las evoluciones hereden el shiny de los fondos. */
    const chainByDex = new Map<number, number>();
    appPokemons.forEach(pokemon => {
        const dexNr = Number(pokemon.specieId || pokemon.id);
        if (pokemon.evolutionChainId && !chainByDex.has(dexNr)) chainByDex.set(dexNr, Number(pokemon.evolutionChainId));
    });

    return {
        chainByDex,
        pokeApiIdsByName,
        shadowIds: new Set<number>(shadows.map((item: any) => Number(item.id))),
        dynamaxIds: new Set<number>(dynamax.filter((item: any) => item.type !== 'gigantamax').map((item: any) => Number(item.id))),
        gmaxDexNrs,
    };
};

/** Upsert por `key` y desactiva lo que no vino en esta corrida (salvo lo que matchea `keep`). */
/** `optional`: campos que se borran si esta corrida no los trae (un disfraz que dejó de cruzar con Bulbapedia). */
const upsertAll = async (model: any, items: any[], syncedAt: Date, keep: Record<string, unknown> = {}, optional: string[] = []) => {
    if (items.length) {
        await model.bulkWrite(items.map(item => {
            const unset = Object.fromEntries(optional.filter(field => item[field] === undefined).map(field => [field, '']));
            return {
                updateOne: {
                    filter: {key: item.key},
                    update: {$set: {...item, active: true, syncedAt}, ...(Object.keys(unset).length ? {$unset: unset} : {})},
                    upsert: true,
                },
            };
        }));
    }
    const deactivated = await model.updateMany({...keep, key: {$nin: items.map(item => item.key)}, active: true}, {$set: {active: false}});
    return deactivated.modifiedCount || 0;
};

/**
 * Copia al storage las imágenes de fondo nuevas o cambiadas y mide su franja
 * negra de abajo (`cropBottom`). Lo que no cambió desde la corrida anterior
 * se reusa sin bajar nada. Si el storage falla, queda la URL de Bulbapedia y
 * se reintenta en la próxima corrida.
 */
const storeBackgroundImages = async (backgrounds: any[], warnings: string[], storeImages: boolean) => {
    const existing = new Map<string, any>((await GoBackgroundModel.find({}, {key: 1, image: 1, sourceImage: 1, imageStored: 1, cropBottom: 1}).lean())
        .map((item: any) => [item.key, item]));
    let stored = 0;
    if (storeImages) try {
        await storageService.createFolder('GoBackgrounds', 'PokeCollection/Pokemons');
    } catch {
        /* Ya existe, o el storage no responde: lo vemos al subir. */
    }
    for (const background of backgrounds) {
        const previous = existing.get(background.key);
        const sameSource = previous?.sourceImage === background.sourceImage;
        const reuseImage = sameSource && previous?.imageStored;
        const reuseCrop = sameSource && typeof previous?.cropBottom === 'number';

        background.image = reuseImage ? previous.image : background.sourceImage;
        background.imageStored = !!reuseImage;
        if (reuseCrop) background.cropBottom = previous.cropBottom;

        const upload = !reuseImage && storeImages;
        if (!background.sourceImage || (!upload && reuseCrop)) continue;
        try {
            /* La bajamos nosotros: el storage la pediría con el cliente `https`
               de Node y Cloudflare se lo rechaza, igual que a axios. */
            const image = await (globalThis as any).fetch(background.sourceImage, {headers: {'User-Agent': USER_AGENT}});
            if (!image.ok) throw new Error(`Bulbapedia respondió ${image.status}`);
            const buffer = Buffer.from(await image.arrayBuffer());
            if (!reuseCrop) background.cropBottom = detectBottomBand(buffer);
            if (upload) {
                const type = image.headers.get('content-type') || 'image/png';
                const response = await storageService.uploadGoBackgroundImageByBase64(background.key, `data:${type};base64,${buffer.toString('base64')}`);
                background.image = response.data.previewLink;
                background.imageStored = true;
                stored++;
            }
            await sleep(150);
        } catch (error: any) {
            warnings.push(`No se pudo procesar la imagen de ${background.name} (${GO_BACKGROUND_PATH}): ${error?.message}`);
        }
    }
    return stored;
};

/**
 * Copia al storage las imágenes de los disfraces que vienen de Bulbapedia:
 * Cloudflare no deja que el navegador las pida desde otro sitio (403). Cada
 * URL se copia una sola vez (`goStoredImages`). Si el storage falla o no se
 * puede copiar (el script contra prod), queda la URL de Bulbapedia y se
 * reintenta en la próxima corrida.
 */
const storeCostumeImages = async (costumes: GoCostumeDraft[], warnings: string[], storeImages: boolean) => {
    const fields = ['image', 'shinyImage'] as const;
    const urls = [...new Set(costumes.flatMap(costume => fields.map(field => costume[field]))
        .filter((url): url is string => !!url && url.includes('bulbagarden')))];
    const stored = new Map<string, string>((await GoStoredImageModel.find({url: {$in: urls}}).lean())
        .map((item: any) => [item.url, item.storedUrl]));
    let count = 0;
    if (storeImages && urls.some(url => !stored.has(url))) try {
        await storageService.createFolder('GoCostumes', 'PokeCollection/Pokemons');
    } catch {
        /* Ya existe, o el storage no responde: lo vemos al subir. */
    }
    for (const url of urls.filter(item => storeImages && !stored.has(item))) {
        try {
            const response = await (globalThis as any).fetch(url, {headers: {'User-Agent': USER_AGENT}});
            if (!response.ok) throw new Error(`Bulbapedia respondió ${response.status}`);
            const buffer = Buffer.from(await response.arrayBuffer());
            const type = response.headers.get('content-type') || 'image/png';
            const name = decodeURIComponent(url.split('/').pop() || '').replace(/\.[a-z]+$/i, '');
            const upload = await storageService.uploadGoCostumeImageByBase64(name, `data:${type};base64,${buffer.toString('base64')}`);
            stored.set(url, upload.data.previewLink);
            await GoStoredImageModel.updateOne({url}, {$set: {url, storedUrl: upload.data.previewLink, createdAt: new Date()}}, {upsert: true});
            count++;
            await sleep(150);
        } catch (error: any) {
            warnings.push(`No se pudo copiar la imagen ${url} (${GO_COSTUME_PATH}): ${error?.message}`);
        }
    }
    costumes.forEach(costume => fields.forEach(field => {
        const url = costume[field];
        if (url && stored.has(url)) costume[field] = stored.get(url);
    }));
    return count;
};

/**
 * Las huellas de los sprites (ver `goCostume.match.ts`). Se guardan por URL:
 * solo se baja lo que no se vio nunca. Las de Bulbapedia van con nuestro
 * User-Agent y el `fetch` nativo, como el resto de lo de Bulbapedia.
 */
const loadFingerprints = async (urls: string[]) => {
    const unique = [...new Set(urls)];
    const result = new Map<string, Float32Array>();
    const cached = await GoImageFingerprintModel.find({url: {$in: unique}}).lean();
    const seen = new Set<string>();
    cached.forEach((item: any) => {
        seen.add(item.url);
        if (item.fingerprint) result.set(item.url, bufferToFingerprint(Buffer.from(item.fingerprint.buffer || item.fingerprint)));
    });
    for (const url of unique.filter(item => !seen.has(item))) {
        let value: Float32Array | undefined;
        try {
            const response = await (globalThis as any).fetch(url, {headers: {'User-Agent': USER_AGENT}});
            /* Un 404 se guarda igual (sin huella), para no pedirlo cada semana. */
            if (response.ok) value = fingerprint(Buffer.from(await response.arrayBuffer()));
            else if (response.status !== 404) continue;
        } catch {
            continue;
        }
        if (value) result.set(url, value);
        await GoImageFingerprintModel.updateOne({url}, {$set: {url, fingerprint: value ? fingerprintToBuffer(value) : undefined, createdAt: new Date()}}, {upsert: true});
        await sleep(url.includes('bulbagarden') ? 150 : 20);
    }
    return result;
};

/**
 * Cruza los disfraces del Game Master con los de Bulbapedia: los que cruzan
 * toman el nombre de Bulbapedia, y los que Bulbapedia tiene y el Game Master
 * no (evoluciones disfrazadas, como Ivysaur con visor de Pikachu) se agregan
 * con su imagen. Devuelve los códigos de Bulbapedia de cada disfraz, para
 * resolver los fondos.
 */
const addEventCostumes = async (costumes: GoCostumeDraft[], rawEvents: EventCostume[], pokemons: GoPokemonDraft[], defaultKeyByDex: Map<number, string>) => {
    /* La forma del disfraz (Pumpkaboo chico, Wooper de Paldea), si la especie la tiene. */
    const keysByDex = new Map<number, string[]>();
    pokemons.filter(pokemon => pokemon.kind !== 'female')
        .forEach(pokemon => keysByDex.set(pokemon.dexNr, [...(keysByDex.get(pokemon.dexNr) || []), pokemon.key]));
    const events = rawEvents.map(event => ({
        ...event,
        pokemonKey: costumeFormKey(event.code, keysByDex.get(event.dexNr) || []) || defaultKeyByDex.get(event.dexNr),
    }));
    const files = events.flatMap(event => [`GO${event.file}.png`, `GO${event.file} s.png`]);
    const imageUrls = await fetchImageUrls(files);
    const imageOf = (event: EventCostume) => imageUrls.get(`GO${event.file}.png`);
    const shinyOf = (event: EventCostume) => imageUrls.get(`GO${event.file} s.png`);

    const fingerprints = await loadFingerprints([
        ...costumes.map(costume => costume.image).filter(Boolean) as string[],
        ...events.map(imageOf).filter(Boolean) as string[],
    ]);
    const matches = matchCostumes(costumes, events.map(event => ({...event, image: imageOf(event)})), fingerprints);
    const byKey = new Map(costumes.map(costume => [costume.key, costume]));

    let named = 0, added = 0;
    events.forEach((event, index) => {
        const matched = byKey.get(matches.get(event.file) || '');
        if (matched) {
            matched.name = event.name;
            matched.bulbapediaFile = event.file;
            named++;
            return;
        }
        const pokemonKey = event.pokemonKey;
        const image = imageOf(event);
        if (!pokemonKey || !image) return;
        /* Prefijo propio: no choca con los códigos del Game Master y se nota de dónde vino. */
        const code = `BP_${event.code}`;
        costumes.push({
            key: `${pokemonKey}:${code}`,
            pokemonKey,
            dexNr: event.dexNr,
            code,
            name: event.name,
            image,
            shinyImage: shinyOf(event),
            order: 1000 + index,
            source: 'bulbapedia',
            bulbapediaFile: event.file,
        });
        added++;
    });
    return {named, added};
};

const runSync = async (syncId: any, storeImages: boolean) => {
    const warnings: string[] = [];
    const syncedAt = new Date();

    const [{data: pokedex}, context] = await Promise.all([http.get(POKEDEX_URL), buildContext()]);
    /* De a una y con pausa: Bulbapedia pide no martillar la API. */
    const eventText = await fetchWikitext('Event_Pokémon_(GO)');
    await sleep(1000);
    const backgroundText = await fetchWikitext('Background_(GO)');
    await sleep(1000);
    /* Si falla, Spinda queda con los patrones que tienen imagen. */
    let spindaPatterns: number[] = [];
    try {
        spindaPatterns = parseSpindaPatterns(await fetchWikitext('Spinda_(GO)'));
    } catch (error: any) {
        warnings.push(`No se pudieron leer los patrones de Spinda: ${error?.message}`);
    }
    if (!spindaPatterns.length) warnings.push('Spinda (GO) no trajo patrones: quedan los que tienen imagen');
    if (!Array.isArray(pokedex) || pokedex.length < 500) {
        throw new Error(`pokedex.json vino incompleto (${Array.isArray(pokedex) ? pokedex.length : typeof pokedex} entradas)`);
    }

    const {pokemons, costumes, defaultKeyByDex, warnings: pokemonWarnings} = buildPokemons(pokedex, {...context, spindaPatterns});
    warnings.push(...pokemonWarnings);

    costumes.forEach(costume => costume.source = 'gamemaster');
    /* Si falla Bulbapedia quedan los del Game Master con su código como nombre. */
    let named = 0, costumesFromBulbapedia = 0, costumesNotInBulbapedia = 0;
    try {
        const result = await addEventCostumes(costumes, parseEventCostumes(eventText), pokemons, defaultKeyByDex);
        named = result.named;
        costumesFromBulbapedia = result.added;
        /* Lo del Game Master que Bulbapedia no tiene no es un disfraz que se pueda
         * conseguir: formas (Kyogre primigenio, Xerneas neutral) o cosas que nunca
         * salieron (Pikachu `PI`). Quedan inactivos. Solo si el cruce anduvo. */
        const notInBulbapedia = costumes.filter(costume => !costume.bulbapediaFile);
        costumesNotInBulbapedia = notInBulbapedia.length;
        notInBulbapedia.forEach(costume => costumes.splice(costumes.indexOf(costume), 1));
    } catch (error: any) {
        warnings.push(`No se pudieron cruzar los disfraces con Bulbapedia: ${error?.message}`);
    }
    disambiguateCostumeNames(costumes);

    const allKeys = new Set(pokemons.map(pokemon => pokemon.key));
    const pokemonKeysByDex = new Map<number, string[]>();
    pokemons.filter(pokemon => pokemon.kind !== 'female').forEach(pokemon => {
        pokemonKeysByDex.set(pokemon.dexNr, [...(pokemonKeysByDex.get(pokemon.dexNr) || []), pokemon.key]);
    });
    /* La forma por defecto va primero: es la que toma un código sin sufijo. */
    pokemonKeysByDex.forEach((keys, dexNr) => {
        const defaultKey = defaultKeyByDex.get(dexNr);
        if (defaultKey && keys.includes(defaultKey)) pokemonKeysByDex.set(dexNr, [defaultKey, ...keys.filter(key => key !== defaultKey)]);
    });
    const costumeKeysByDex = new Map<number, Map<string, string>>();
    costumes.forEach(costume => {
        if (!costumeKeysByDex.has(costume.dexNr)) costumeKeysByDex.set(costume.dexNr, new Map());
        const codes = costumeKeysByDex.get(costume.dexNr)!;
        codes.set(normalizeCode(costume.code), costume.key);
        /* "Background (GO)" usa los códigos de Bulbapedia (`0001V20`). */
        if (costume.bulbapediaFile) codes.set(normalizeCode(costume.bulbapediaFile.replace(/^\d{3,4}/, '')), costume.key);
    });
    const {backgrounds: drafts, warnings: backgroundWarnings} = parseBackgrounds(backgroundText, {pokemonKeysByDex, costumeKeysByDex, allKeys});
    warnings.push(...backgroundWarnings);
    const dexByKey = new Map(pokemons.map(pokemon => [pokemon.key, pokemon.dexNr]));
    const shinyInherited = inheritEvolutionShiny(drafts, key => {
        const dexNr = dexByKey.get(key);
        return dexNr === undefined ? undefined : context.chainByDex.get(dexNr) ?? -dexNr;
    });
    /*
     * Si Bulbapedia cambió el formato de la tabla, no pisamos los fondos que
     * había, pero el resto del catálogo (pokémon, disfraces) se guarda igual.
     */
    const backgroundsOk = drafts.length >= 20;
    if (!backgroundsOk) {
        warnings.push(`Background (GO) devolvió solo ${drafts.length} fondos: ¿cambió el formato de la página? Quedan los fondos que había.`);
        logger.error('Go catalog backgrounds not updated', {action: 'GO_CATALOG_SYNC', error: new Error(`Background (GO): ${drafts.length} fondos`)});
        drafts.length = 0;
    }

    const imageUrls = await fetchImageUrls([...new Set(drafts.map(draft => draft.imageFile).filter(Boolean) as string[])]);
    const backgrounds = drafts.map(({imageFile, ...draft}) => ({
        ...draft,
        sourceImage: imageFile ? imageUrls.get(imageFile) : undefined,
    }));
    const imagesStored = await storeBackgroundImages(backgrounds, warnings, storeImages);
    const costumeImagesStored = await storeCostumeImages(costumes, warnings, storeImages);

    const counts = {
        pokemons: pokemons.length,
        costumes: costumes.length,
        costumesNamedFromBulbapedia: named,
        costumesFromBulbapedia,
        costumesNotInBulbapedia,
        backgrounds: backgrounds.length,
        backgroundEligible: backgrounds.reduce((total, background) => total + background.eligible.length, 0),
        backgroundShinyInherited: shinyInherited,
        backgroundImagesStored: imagesStored,
        costumeImagesStored,
        pokemonsDeactivated: await upsertAll(GoPokemonModel, pokemons, syncedAt),
        costumesDeactivated: await upsertAll(GoCostumeModel, costumes, syncedAt, {}, ['bulbapediaFile']),
        backgroundsDeactivated: backgroundsOk ? await upsertAll(GoBackgroundModel, backgrounds, syncedAt, {manual: {$ne: true}}) : 0,
    };

    await GoCatalogSyncModel.updateOne({_id: syncId}, {$set: {status: 'success', finishedAt: new Date(), counts, warnings}});
    return {counts, warnings};
};

/**
 * Corre la sincronización si no hay otra en curso. Con `storeImages: false`
 * no copia imágenes al storage (el script contra prod corre fuera del
 * contenedor y no llega al storage de prod): quedan las de Bulbapedia hasta la
 * próxima corrida del server.
 * Devuelve `null` si estaba
 * bloqueada. Los errores quedan guardados en `goCatalogSyncs` y se relanzan.
 */
export const syncGoCatalog = async (trigger: GoCatalogSync['trigger'], {storeImages = true} = {}) => {
    const running = await GoCatalogSyncModel.findOne({status: 'running', startedAt: {$gt: new Date(Date.now() - LOCK_TIMEOUT_MS)}}).lean();
    if (running) {
        logger.info('Go catalog sync skipped: another run in progress', {action: 'GO_CATALOG_SYNC', result: Result.SUCCESS});
        return null;
    }
    const sync = await GoCatalogSyncModel.create({trigger, status: 'running', startedAt: new Date()});
    logger.info('Go catalog sync started', {action: 'GO_CATALOG_SYNC', result: Result.IN_PROGRESS, params: {trigger}});
    try {
        const result = await runSync(sync._id, storeImages);
        logger.info('Go catalog sync finished', {action: 'GO_CATALOG_SYNC', result: Result.SUCCESS, params: result.counts});
        return result;
    } catch (error: any) {
        await GoCatalogSyncModel.updateOne({_id: sync._id}, {$set: {status: 'error', finishedAt: new Date(), error: error?.message || String(error)}});
        logger.error('Go catalog sync failed', {action: 'GO_CATALOG_SYNC', error});
        throw error;
    }
};

export const lastGoCatalogSync = () => GoCatalogSyncModel.findOne({}).sort({startedAt: -1}).lean();
