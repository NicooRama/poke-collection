import {GameDexEntryModel, GameModel, GameProgressModel} from "./game.model";
import {Game, GameDexEntryWithProgress, GameVersion} from "./game.interface";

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
    setCaught,
};
