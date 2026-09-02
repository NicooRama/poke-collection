import {ApiError, apiLogging, LoggedRequest, MongoRequest, Result, UserRequest} from "@consus/node-core";
import {NextFunction, Response} from "express";
import {logger} from "../core/logger";
import {GameService} from "./game.service";
import {gameMessages} from "./game.messages";

const gameLogging = apiLogging(logger, 'Game');
const pokedexLogging = apiLogging(logger, 'Game pokedex');
const comparisonLogging = apiLogging(logger, 'Game comparison');

const all = async (req: LoggedRequest & MongoRequest, res: Response, next: NextFunction): Promise<void> => {
    gameLogging.all.start(req);

    let games;
    try {
        games = await GameService.allPlayable();
    } catch (e) {
        gameLogging.all.error(req, e);
        return next(e);
    }

    res.setHeader('X-Total-Count', games.length);
    res.json(games);
    gameLogging.all.finish(req);
};

// El pokedex es publico, asi que `user` puede no venir: en ese caso se devuelve
// el listado del juego sin progreso.
type OptionalUserRequest = LoggedRequest & MongoRequest & { user?: UserRequest['user'] };

const pokedex = async (req: OptionalUserRequest, res: Response, next: NextFunction): Promise<void> => {
    pokedexLogging.all.start(req);

    const {version} = req.params;
    let entries;
    try {
        entries = await GameService.pokedexForVersion(req.user?._id, version);
    } catch (e) {
        pokedexLogging.all.error(req, e);
        return next(e);
    }

    if (!entries) {
        return next(new ApiError(404, gameMessages.NOT_FOUND, "Not Found"));
    }

    res.setHeader('X-Total-Count', entries.length);
    res.json(entries);
    pokedexLogging.all.finish(req);
};

const MIN_COMPARED = 2;
const MAX_COMPARED = 3;

/**
 * `?versions=red,crystal`. Es publico: la comparacion no depende del usuario,
 * solo de que juegos estan sincronizados.
 */
const compare = async (req: LoggedRequest & MongoRequest, res: Response, next: NextFunction): Promise<void> => {
    comparisonLogging.all.start(req);

    const requested = String(req.query.versions ?? '')
        .split(',')
        .map((version) => version.trim())
        .filter(Boolean);
    const versions = [...new Set(requested)];

    if (versions.length < MIN_COMPARED || versions.length > MAX_COMPARED) {
        return next(new ApiError(400, gameMessages.INVALID_COMPARISON, "Bad Request"));
    }

    let comparison;
    try {
        comparison = await GameService.compareVersions(versions);
    } catch (e) {
        comparisonLogging.all.error(req, e);
        return next(e);
    }

    if (!comparison) {
        return next(new ApiError(404, gameMessages.NOT_FOUND, "Not Found"));
    }

    res.setHeader('X-Total-Count', comparison.entries.length);
    res.json(comparison);
    comparisonLogging.all.finish(req);
};

const updateProgress = async (req: LoggedRequest & MongoRequest & UserRequest, res: Response, next: NextFunction): Promise<void> => {
    logger.info('Trying to update game progress', {req, result: Result.IN_PROGRESS});

    const {version, pokemonId} = req.params;
    const caught = req.body?.caught === true;

    const game = await GameService.findGameByVersion(version);
    if (!game) {
        return next(new ApiError(404, gameMessages.NOT_FOUND, "Not Found"));
    }

    let result;
    try {
        result = await GameService.setCaught(req.user._id, version, Number(pokemonId), caught);
    } catch (e) {
        logger.error('Error found on updating game progress', {req, error: e});
        return next(e);
    }

    res.json({message: gameMessages.UPDATED_SUCCESSFULLY, data: result});
    logger.info('Game progress updated successfully', {req, result: Result.SUCCESS});
};

export const gameController = {
    all,
    pokedex,
    compare,
    updateProgress,
};
