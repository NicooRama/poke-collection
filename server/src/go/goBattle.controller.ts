import {apiLogging, LoggedRequest, MongoRequest, UserRequest} from "@consus/node-core";
import {NextFunction, Response} from "express";
import {logger} from "../core/logger";
import {GoBattlePokemonService} from "./goBattle.service";

const loggingChain = apiLogging(logger, 'GO Battle Pokemon chain evolution');
// const loggingPoke = apiLogging(logger, 'GO Battle Pokemon');

const groupByEvolutionChain = async (req: LoggedRequest & MongoRequest & UserRequest, res: Response, next: NextFunction): Promise<void> => {
    loggingChain.all.start(req);
    let pokemons;
    console.log(req.mongoParams)
    try {
        pokemons = await GoBattlePokemonService.groupByEvolutionChain(req.mongoParams)
    } catch (e) {
        loggingChain.all.error(req, e);
        return next(e);
    }

    let count = 0;
    try {
        count = await GoBattlePokemonService.countGroupByEvolutionChain(req.mongoParams)
    } catch (error) {
        loggingChain.all.countError(req,error);
        return next(error);
    }

    res.setHeader('X-Total-Count', count);

    res.json(pokemons);
    loggingChain.all.finish(req);
}

export const goBattleController = {
    groupByEvolutionChain
}
