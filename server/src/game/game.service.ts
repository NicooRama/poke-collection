import {GameDexEntryModel, GameModel, GameProgressModel} from "./game.model";
import {Game, GameDexEntry, GameDexEntryWithProgress, GameVersion} from "./game.interface";

/** Un juego jugable = una version concreta dentro de un version-group sincronizado. */
export interface PlayableGame extends GameVersion {
    versionGroup: string;
    pokedex: string;
    pokedexName: string;
    generation: number;
    entryCount: number;
}

/**
 * Solo devolvemos juegos ya sincronizados: si PokeAPI no tiene encuentros para
 * un version-group, el persistor no lo guarda y por lo tanto no aparece aca.
 */
const allPlayable = async (): Promise<PlayableGame[]> => {
    const games = await GameModel.find({}).sort({order: 1}).lean();

    return games.flatMap((game: Game) =>
        (game.versions || []).map((version) => ({
            ...version,
            versionGroup: game.versionGroup,
            pokedex: game.pokedex,
            pokedexName: game.pokedexName,
            generation: game.generation,
            entryCount: game.entryCount,
        }))
    );
};

const findGameByVersion = async (version: string): Promise<Game | null> => {
    return GameModel.findOne({'versions.key': version}).lean();
};

/**
 * Pokedex del juego con el progreso del usuario mezclado. Los encuentros se
 * filtran a la version elegida: dentro de un mismo version-group, Sword y
 * Shield tienen exclusivos distintos.
 *
 * Sin `userId` (la pantalla es publica) se devuelve el pokedex igual, con todo
 * en `caught: false`, y no se consulta el progreso.
 */
const pokedexForVersion = async (userId: string | undefined, version: string): Promise<GameDexEntryWithProgress[] | null> => {
    const game = await findGameByVersion(version);
    if (!game) {
        return null;
    }

    const [entries, progress] = await Promise.all([
        GameDexEntryModel.find({versionGroup: game.versionGroup}).sort({entryNumber: 1}).lean(),
        userId ? GameProgressModel.find({userId, version, caught: true}).lean() : [],
    ]);

    const caughtIds = new Set(progress.map((p) => p.pokemonId));

    return entries.map((entry: any) => ({
        ...entry,
        encounters: (entry.encounters || []).filter((e: any) => e.version === version),
        caught: caughtIds.has(entry.pokemonId),
    }));
};

/**
 * Como se consigue un pokemon en una version concreta:
 * - `wild`: aparece salvaje (hay encuentros de esa version).
 * - `evolution`: no aparece salvaje pero su preevolucion si se consigue.
 * - `absent`: no esta en la pokedex del juego, o su linea evolutiva no arranca
 *   en ningun lado (en el juego real, solo por intercambio).
 */
export type AvailabilitySource = 'wild' | 'evolution' | 'absent';

export interface GameAvailability {
    version: string;
    source: AvailabilitySource;
    /** Mejor ubicacion salvaje, cuando `source` es 'wild'. */
    location?: string;
    method?: string;
    /** De quien evoluciona, cuando `source` es 'evolution'. */
    evolvesFrom?: string;
}

export interface GameComparisonEntry {
    pokemonId: number;
    pokemonName: string;
    image: { normal?: string; shiny?: string };
    /** Una entrada por version comparada, en el mismo orden que `versions`. */
    availability: GameAvailability[];
}

export interface GameComparison {
    versions: PlayableGame[];
    entries: GameComparisonEntry[];
}

const bestWildEncounter = (entry: GameDexEntry, version: string) =>
    (entry.encounters || []).find((encounter) => encounter.version === version);

/**
 * Resuelve la disponibilidad hacia atras por la linea evolutiva: Primeape no
 * aparece salvaje en Red, pero Mankey si, asi que en Red se consigue. El memo
 * es por version y `visiting` corta una cadena ciclica por si los datos de
 * PokeAPI trajeran una.
 */
const resolveAvailability = (
    version: string,
    pokemonId: number,
    entriesById: Map<number, GameDexEntry>,
    memo: Map<number, GameAvailability>,
    visiting: Set<number>,
): GameAvailability => {
    const cached = memo.get(pokemonId);
    if (cached) {
        return cached;
    }

    const absent: GameAvailability = {version, source: 'absent'};
    const entry = entriesById.get(pokemonId);
    if (!entry) {
        return absent;
    }

    const wild = bestWildEncounter(entry, version);
    if (wild) {
        const available: GameAvailability = {version, source: 'wild', location: wild.location, method: wild.method};
        memo.set(pokemonId, available);
        return available;
    }

    if (entry.evolvesFrom && !visiting.has(pokemonId)) {
        visiting.add(pokemonId);
        const from = resolveAvailability(version, entry.evolvesFrom.fromPokemonId, entriesById, memo, visiting);
        visiting.delete(pokemonId);

        if (from.source !== 'absent') {
            const byEvolution: GameAvailability = {
                version,
                source: 'evolution',
                evolvesFrom: entry.evolvesFrom.fromPokemonName,
            };
            memo.set(pokemonId, byEvolution);
            return byEvolution;
        }
    }

    memo.set(pokemonId, absent);
    return absent;
};

/**
 * Compara 2 o 3 versiones y devuelve la union de sus pokedex con como se
 * consigue cada pokemon en cada una. Las versiones pueden ser de version-groups
 * distintos (Crystal vs Red), asi que la identidad es el `pokemonId` nacional y
 * no el numero de pokedex, que cambia de un juego a otro.
 *
 * Devuelve `null` si alguna version no existe o no esta sincronizada.
 */
const compareVersions = async (versions: string[]): Promise<GameComparison | null> => {
    const playable = await allPlayable();
    const selected = versions.map((version) => playable.find((game) => game.key === version));
    if (selected.some((game) => !game)) {
        return null;
    }

    const games = selected as PlayableGame[];
    const versionGroups = [...new Set(games.map((game) => game.versionGroup))];
    const entries: GameDexEntry[] = await GameDexEntryModel.find({versionGroup: {$in: versionGroups}}).lean();

    const byGroup = new Map<string, Map<number, GameDexEntry>>();
    versionGroups.forEach((group) => byGroup.set(group, new Map()));
    entries.forEach((entry) => byGroup.get(entry.versionGroup)!.set(entry.pokemonId, entry));

    // Un memo por version, no por version-group: dentro de gold-silver, Gold y
    // Silver tienen exclusivos distintos.
    const memos = new Map<string, Map<number, GameAvailability>>();
    games.forEach((game) => memos.set(game.key, new Map()));

    const pokemonById = new Map<number, GameDexEntry>();
    entries.forEach((entry) => {
        if (!pokemonById.has(entry.pokemonId)) {
            pokemonById.set(entry.pokemonId, entry);
        }
    });

    const comparison = [...pokemonById.values()]
        .sort((a, b) => a.pokemonId - b.pokemonId)
        .map((entry) => ({
            pokemonId: entry.pokemonId,
            pokemonName: entry.pokemonName,
            image: entry.image,
            availability: games.map((game) =>
                resolveAvailability(
                    game.key,
                    entry.pokemonId,
                    byGroup.get(game.versionGroup)!,
                    memos.get(game.key)!,
                    new Set(),
                )
            ),
        }));

    return {versions: games, entries: comparison};
};

const setCaught = async (userId: string, version: string, pokemonId: number, caught: boolean) => {
    await GameProgressModel.updateOne(
        {userId, version, pokemonId},
        {$set: {caught}},
        {upsert: true}
    );
    return {version, pokemonId, caught};
};

export const GameService = {
    allPlayable,
    findGameByVersion,
    pokedexForVersion,
    compareVersions,
    setCaught,
};
