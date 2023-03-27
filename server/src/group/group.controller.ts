import {LoggedRequest, Result, UserRequest} from "@consus/node-core";
import {NextFunction, Response} from "express";
import {logger} from "../core/logger";
import {GroupModel} from "./group.model";
import {groupMessages} from "./group.messages";
import {Types} from "mongoose";

const pokemonToUpdateQuery = (pokemon: any): any => {
    const fields = ['status', 'isOriginal', 'isBootLeg', 'isVintage', 'withBox', 'providers'];
    const prefixedObj = {};
    for (const key in pokemon) {
        if (fields.includes(key)) {
            if (pokemon[key] !== null && pokemon[key] !== undefined) {
                const prefixedKey = `pokemons.$.${key}`;
                prefixedObj[prefixedKey] = pokemon[key];
            }
        }
    }
    return prefixedObj;
}

export const summary = async (req: UserRequest & LoggedRequest, res: Response, next: NextFunction): Promise<void> => {
    logger.info('Trying to get collection summary', {
        req,
        result: Result.IN_PROGRESS,
    });
    const result = await GroupModel.aggregate([
        { $match: { userId: req.user._id } },
        { $unwind: '$pokemons' },
        { $group: { _id: '$pokemons.status', count: { $sum: 1 } } }
    ]);

    const counts = result.reduce((obj, item) => {
        obj[item._id] = item.count;
        return obj;
    }, {});

    const defaults = { owned: 0, pending: 0, shipped: 0 };
    const summary = {...defaults, ...counts};

    res.json({
        ...summary,
        total: Object.values(summary).reduce((acc: number, val: number) => acc + val, 0)
    });

    logger.info('Collection summary found successfully', {
        req,
        result: Result.SUCCESS,
    });
}

export const updatePokemon = async (req: LoggedRequest, res: Response, next: NextFunction) => {
    const {id, pokemonName} = req.params;
    const pokemon = req.body;
    const params = {id, pokemonName, pokemon};
    logger.info('Trying to update pokemon', {
        req,
        result: Result.IN_PROGRESS,
        params,
    });

    let updatedGroup;
    try {
        updatedGroup = await GroupModel.findOneAndUpdate({
                'pokemons.name': pokemonName,
                _id: Types.ObjectId(id),
            },
            {
                $set: pokemonToUpdateQuery(pokemon)
            }, {new: true})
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

    logger.info('Pokemon updated successfully', {
        req,
        result: Result.SUCCESS,
        params,
    });
}
