import {ApiError, apiLogging, LoggedRequest, MongoRequest, Result, UserRequest} from "@consus/node-core";
import {NextFunction, Response} from "express";
import {logger} from "../core/logger";
import {GameService} from "./game.service";
import {gameMessages} from "./game.messages";

const gameLogging = apiLogging(logger, 'Game');
const pokedexLogging = apiLogging(logger, 'Game pokedex');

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
    updateProgress,
};
