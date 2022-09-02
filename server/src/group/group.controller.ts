import {LoggedRequest, Result} from "@consus/node-core";
import {NextFunction, Response} from "express";
import {logger} from "../core/logger";
import {Group} from "./group.interface";
import {GroupModel} from "./group.model";
import {groupMessages} from "./group.messages";
import {Types} from "mongoose";

export const updatePokemon = async (req: LoggedRequest, res: Response, next: NextFunction) => {
    const {id, pokemonName} = req.params;
    const pokemon = req.body;
    const params = {id, pokemonName, pokemon};
    logger.info('Trying to update pokemon', {
        req,
        result: Result.IN_PROGRESS,
        params,
    });

    let group: Group;

    try {
        group = await GroupModel.findById(id).lean();
    } catch (e) {
        return next(e);
    }

    const index = group.pokemons.findIndex((pokemon) => pokemon.name === pokemonName);
    if(index < 0) {
        const error =  new Error('Doesn\'t find pokemon in the group');
        logger.error('Doesn\'t find pokemon in the group', {
            req,
            error,
            params
        });
        return next(error);
    }

    delete pokemon._id;
    group.pokemons[index] = pokemon;

    let updatedGroup;
    try {
        updatedGroup = await GroupModel.findOneAndUpdate({
                //@ts-ignore
                _id: Types.ObjectId(id),
            },
            {$set: {...group}},
            {new: true})
    } catch (error) {
        logger.error('Error found on updated pokemon', {
            req,
            error,
            params
        });
        return next(error)
    }

    res.json({
        message: groupMessages.POKEMON_UPDATE_SUCCESSFULLY,
        data: updatedGroup
    });
}
