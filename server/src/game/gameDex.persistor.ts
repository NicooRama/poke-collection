/**
 * Construye el dataset "como conseguir cada pokemon en cada juego".
 *
 * PokeAPI expone los encuentros por pokemon (`/pokemon/{id}/encounters`), asi
 * que armar el pokedex de un juego cuesta una request por entrada (151 a 400).
 * Pedirlo en vivo no es viable, por eso se precomputa aca y se guarda en Mongo.
 *
 * Cobertura: los encuentros solo existen hasta Gen 8 (+ Let's Go). BDSP,
 * Legends Arceus y Scarlet/Violet devuelven vacio, asi que esos version-groups
 * no se persisten y no aparecen en el selector del front.
 *
 *   npm run persist:game-dex -- --list
 *   npm run persist:game-dex -- sword-shield
 *   npm run persist:game-dex -- --all
 *   npm run persist:game-dex -- sword-shield --dry-run
 */
import axios from 'axios';
import {connectToMongo, disconnectFromMongo} from "../core/mongo";
import {GameDexEntryModel, GameModel} from "./game.model";
import {GameEncounter, GameEvolutionSource} from "./game.interface";

const api = axios.create({baseURL: 'https://pokeapi.co/api/v2', timeout: 30000});

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// PokeAPI pide no golpearla en paralelo agresivamente; de a 10 anda comodo.
const BATCH_SIZE = 10;
const BATCH_PAUSE_MS = 200;

const args = process.argv.slice(2);
const DRY_RUN = args.includes('--dry-run');
const LIST_ONLY = args.includes('--list');
const ALL = args.includes('--all');
const TARGETS = args.filter((a) => !a.startsWith('--'));

const log = (message: string) => process.stdout.write(`${message}\n`);

const get = async <T>(path: string): Promise<T | null> => {
    try {
        const response = await api.get(path);
        return response.data as T;
    } catch (e: any) {
        if (e.response?.status === 404) return null;
        throw e;
    }
};

const titleize = (slug: string): string =>
    slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

/** `galar-route-2-area` -> `Galar Route 2`. Evita una request por area. */
const areaToLocationName = (slug: string): string => titleize(slug.replace(/-area$/, ''));

const runInBatches = async <T, R>(items: T[], fn: (item: T) => Promise<R>): Promise<R[]> => {
    const results: R[] = [];
    for (let i = 0; i < items.length; i += BATCH_SIZE) {
        const batch = items.slice(i, i + BATCH_SIZE);
        results.push(...await Promise.all(batch.map(fn)));
        const done = Math.min(i + BATCH_SIZE, items.length);
        process.stdout.write(`\r  ${done}/${items.length}`);
        if (done < items.length) await delay(BATCH_PAUSE_MS);
    }
    process.stdout.write('\n');
    return results;
};

/**
 * `version_group` en evolution_details indica desde que juego rige esa regla,
 * no el unico donde aplica. Para un juego dado hay que quedarse con la regla
 * mas reciente cuyo order sea <= al del juego objetivo.
 */
const resolveEvolutionDetail = (details: any[], targetOrder: number, orderByVersionGroup: Map<string, number>) => {
    const applicable = details
        .map((detail) => ({
            detail,
            order: detail.version_group ? (orderByVersionGroup.get(detail.version_group.name) ?? -1) : -1,
        }))
        .filter((d) => d.order <= targetOrder)
        .sort((a, b) => b.order - a.order);

    // Si ninguna regla es anterior al juego (datos raros), usamos la primera.
    return applicable.length ? applicable[0].detail : details[0];
};

const toEvolutionSource = (
    detail: any,
    fromPokemonId: number,
    fromPokemonName: string
): GameEvolutionSource => ({
    fromPokemonId,
    fromPokemonName,
    trigger: detail.trigger?.name ?? 'unknown',
    minLevel: detail.min_level ?? null,
    item: detail.item?.name ?? null,
    heldItem: detail.held_item?.name ?? null,
    timeOfDay: detail.time_of_day || null,
    location: detail.location?.name ?? null,
    minHappiness: detail.min_happiness ?? null,
    minAffection: detail.min_affection ?? null,
    minBeauty: detail.min_beauty ?? null,
    knownMove: detail.known_move?.name ?? null,
    knownMoveType: detail.known_move_type?.name ?? null,
    tradeSpecies: detail.trade_species?.name ?? null,
    gender: detail.gender ?? null,
    needsOverworldRain: detail.needs_overworld_rain ?? null,
    needsSpecialRock: detail.near_special_rock ?? null,
    minSteps: detail.min_steps ?? null,
    turnUpsideDown: detail.turn_upside_down ?? null,
    fromVersionGroup: detail.version_group?.name ?? null,
});

/** Busca en la cadena el nodo de esta especie y devuelve de quien evoluciona. */
const findEvolutionSource = (
    chain: any,
    speciesName: string,
    targetOrder: number,
    orderByVersionGroup: Map<string, number>
): GameEvolutionSource | null => {
    const walk = (node: any, parent: any): GameEvolutionSource | null => {
        if (node.species.name === speciesName) {
            if (!parent || !node.evolution_details?.length) return null;
            const detail = resolveEvolutionDetail(node.evolution_details, targetOrder, orderByVersionGroup);
            const parentId = Number(parent.species.url.split('/').filter(Boolean).pop());
            return toEvolutionSource(detail, parentId, parent.species.name);
        }
        for (const child of node.evolves_to || []) {
            const found = walk(child, node);
            if (found) return found;
        }
        return null;
    };
    return walk(chain, null);
};

/**
 * `max-den-rarity-*` y `max-den-rating-*` describen el slot interno de la
 * incursion, no algo que el jugador pueda buscar. Dejarlas en la clave de
 * agrupacion multiplicaba cada guarida por 4.
 */
const NOISE_CONDITION = /^max-den-/;

/** `honeycalm-island-max-den-a` .. `-f` son la misma zona, una por guarida. */
const DEN_SUFFIX = /-max-den-[a-z0-9]+$/;

const buildEncounters = (locationAreas: any[], versionKeys: Set<string>): GameEncounter[] => {
    // La clave incluye la ubicacion porque las guaridas se colapsan entre
    // areas distintas; agrupar dentro de cada area no alcanzaria.
    const byKey = new Map<string, GameEncounter>();

    for (const area of locationAreas || []) {
        const slug = area.location_area.name.replace(DEN_SUFFIX, '');

        for (const versionDetail of area.version_details || []) {
            const version = versionDetail.version?.name;
            if (!versionKeys.has(version)) continue;

            for (const detail of versionDetail.encounter_details || []) {
                const method = detail.method?.name ?? 'unknown';
                // PokeAPI repite el mismo metodo una vez por slot de nivel, asi
                // que hay que agrupar. Pero las condiciones van en la clave:
                // agrupar solo por metodo mezclaba "de manana nivel 13" con "de
                // noche nivel 15" en una sola fila, y swarm-no con swarm-yes.
                const conditions = (detail.condition_values || [])
                    .map((c: any) => c.name)
                    .filter((name: string) => !NOISE_CONDITION.test(name))
                    .sort();
                const key = `${version}|${slug}|${method}|${conditions.join(',')}`;

                const existing = byKey.get(key);
                if (existing) {
                    existing.minLevel = Math.min(existing.minLevel, detail.min_level);
                    existing.maxLevel = Math.max(existing.maxLevel, detail.max_level);
                    existing.chance = Math.max(existing.chance, detail.chance);
                } else {
                    byKey.set(key, {
                        version,
                        location: areaToLocationName(slug),
                        locationSlug: slug,
                        method,
                        minLevel: detail.min_level,
                        maxLevel: detail.max_level,
                        chance: detail.chance,
                        conditions,
                    });
                }
            }
        }
    }

    const encounters = [...byKey.values()];
    encounters.sort((a, b) => b.chance - a.chance || a.location.localeCompare(b.location));
    return encounters;
};

const syncVersionGroup = async (
    versionGroupName: string,
    orderByVersionGroup: Map<string, number>
): Promise<void> => {
    const versionGroup: any = await get(`/version-group/${versionGroupName}`);
    if (!versionGroup) {
        log(`  ${versionGroupName}: no existe en PokeAPI`);
        return;
    }

    const pokedexRef = versionGroup.pokedexes?.[0];
    if (!pokedexRef) {
        log(`  ${versionGroupName}: sin pokedex asociado, se saltea`);
        return;
    }

    const pokedex: any = await get(`/pokedex/${pokedexRef.name}`);
    const versionKeys = new Set<string>(versionGroup.versions.map((v: any) => v.name));
    const targetOrder = orderByVersionGroup.get(versionGroupName) ?? 0;
    const generation = Number(versionGroup.generation.url.split('/').filter(Boolean).pop());

    log(`\n${versionGroupName} — pokedex ${pokedex.name}, ${pokedex.pokemon_entries.length} entradas, versiones: ${[...versionKeys].join(', ')}`);

    const entries = await runInBatches(pokedex.pokemon_entries, async (entry: any) => {
        const speciesName = entry.pokemon_species.name;
        const species: any = await get(`/pokemon-species/${speciesName}`);
        if (!species) return null;

        // La especie puede tener varias formas; usamos la default.
        const defaultVariety = species.varieties?.find((v: any) => v.is_default) ?? species.varieties?.[0];
        const pokemonName = defaultVariety?.pokemon?.name ?? speciesName;
        const pokemonId = Number(defaultVariety?.pokemon?.url.split('/').filter(Boolean).pop());

        const [locationAreas, chainData] = await Promise.all([
            get<any[]>(`/pokemon/${pokemonId}/encounters`),
            species.evolution_chain ? get<any>(species.evolution_chain.url.replace('https://pokeapi.co/api/v2', '')) : Promise.resolve(null),
        ]);

        const encounters = buildEncounters(locationAreas || [], versionKeys);
        const evolvesFrom = chainData
            ? findEvolutionSource(chainData.chain, speciesName, targetOrder, orderByVersionGroup)
            : null;

        return {
            versionGroup: versionGroupName,
            pokedex: pokedex.name,
            entryNumber: entry.entry_number,
            pokemonId,
            pokemonName,
            image: {
                normal: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${pokemonId}.png`,
                shiny: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/${pokemonId}.png`,
            },
            encounters,
            evolvesFrom,
        };
    });

    const valid = entries.filter(Boolean) as any[];
    const encounterCount = valid.reduce((acc, e) => acc + e.encounters.length, 0);

    if (encounterCount === 0) {
        log(`  sin datos de encuentros — no se persiste (PokeAPI no cubre este juego)`);
        return;
    }

    log(`  ${valid.length} entradas, ${encounterCount} encuentros, ${valid.filter((e) => e.evolvesFrom).length} con evolucion`);

    if (DRY_RUN) {
        log(`  [dry-run] no se escribe nada`);
        return;
    }

    await GameDexEntryModel.deleteMany({versionGroup: versionGroupName});
    await GameDexEntryModel.insertMany(valid);

    await GameModel.updateOne(
        {versionGroup: versionGroupName},
        {
            $set: {
                versions: versionGroup.versions.map((v: any) => ({key: v.name, name: titleize(v.name)})),
                pokedex: pokedex.name,
                pokedexName: titleize(pokedex.name),
                generation,
                order: targetOrder,
                entryCount: valid.length,
                encounterCount,
                lastSyncedAt: new Date(),
            },
        },
        {upsert: true}
    );

    log(`  guardado`);
};

const main = async () => {
    const versionGroups: any = await get('/version-group?limit=100');
    const orderByVersionGroup = new Map<string, number>();

    // El `order` de cada version-group es lo que permite resolver que regla de
    // evolucion rige en cada juego.
    const details = await Promise.all(
        versionGroups.results.map((vg: any) => get<any>(`/version-group/${vg.name}`))
    );
    details.forEach((vg: any) => vg && orderByVersionGroup.set(vg.name, vg.order));

    if (LIST_ONLY) {
        log('version-groups disponibles en PokeAPI:');
        details
            .filter(Boolean)
            .sort((a: any, b: any) => a.order - b.order)
            .forEach((vg: any) => log(`  ${String(vg.order).padStart(3)}  ${vg.name}`));
        return;
    }

    const targets = ALL
        ? details.filter(Boolean).sort((a: any, b: any) => a.order - b.order).map((vg: any) => vg.name)
        : TARGETS;

    if (!targets.length) {
        log('Indica un version-group, --all o --list. Ej: npm run persist:game-dex -- sword-shield');
        return;
    }

    if (!DRY_RUN) await connectToMongo();

    try {
        for (const target of targets) {
            await syncVersionGroup(target, orderByVersionGroup);
        }
    } finally {
        if (!DRY_RUN) await disconnectFromMongo();
    }
};

main()
    .then(() => process.exit(0))
    .catch((e) => {
        process.stderr.write(`${e?.stack || e}\n`);
        process.exit(1);
    });
