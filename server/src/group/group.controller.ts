import {LoggedRequest, Result, UserRequest} from "@consus/node-core";
import {NextFunction, Response} from "express";
import {logger} from "../core/logger";
import {GroupModel} from "./group.model";
import {groupMessages} from "./group.messages";
import {Types} from "mongoose";
import {Status} from "./group.interface";
import {hydrateGroupsVariants, hydrateGroupVariants} from "./group.hydrate";

// Only the catalog id and status are persisted on a figure variant; strip any
// hydrated catalog fields (name, images, ...) that the client may echo back.
const toVariantStatusRecords = (variants: any): any =>
    Array.isArray(variants)
        ? variants
            .filter((variant: any) => variant && variant.variantId)
            .map((variant: any) => ({variantId: variant.variantId, status: variant.status}))
        : variants;

const pokemonToUpdateQuery = (pokemon: any): any => {
    const fields = ['status', 'isOriginal', 'isBootLeg', 'isVintage', 'withBox', 'providers', 'variants'];
    const prefixedObj = {};
    for (const key in pokemon) {
        if (fields.includes(key)) {
            if (pokemon[key] !== null && pokemon[key] !== undefined) {
                const prefixedKey = `pokemons.$.${key}`;
                prefixedObj[prefixedKey] = key === 'variants'
                    ? toVariantStatusRecords(pokemon[key])
                    : pokemon[key];
            }
        }
    }
    return prefixedObj;
}

export const all = async (req: LoggedRequest, res: Response, next: NextFunction): Promise<void> => {
    logger.info('Trying to get groups', {req, result: Result.IN_PROGRESS});
    const {query, projection, sort, skip, limit} = (req as any).mongoParams;

    let groups;
    let count;
    try {
        const statement = GroupModel.find(query).sort(sort);
        if (!isNaN(skip) && !isNaN(limit)) {
            statement.limit(limit).skip(skip);
        }
        if (projection) statement.select(projection);
        groups = await statement.lean().exec();
        count = await GroupModel.countDocuments(query);
    } catch (error) {
        logger.error('Error found getting groups', {req, error});
        return next(error);
    }

    await hydrateGroupsVariants(groups);

    res.setHeader('X-Total-Count', count);
    res.json(groups);
    logger.info('Groups found successfully', {req, result: Result.SUCCESS});
}

export const find = async (req: LoggedRequest, res: Response, next: NextFunction): Promise<void> => {
    const {id} = req.params;
    logger.info('Trying to get group', {req, result: Result.IN_PROGRESS, params: {id}});
    const {projection} = (req as any).mongoParams;

    let group;
    try {
        const statement = GroupModel.findById(id);
        if (projection) statement.select(projection);
        group = await statement.lean().exec();
    } catch (error) {
        logger.error('Error found getting group', {req, error, params: {id}});
        return next(error);
    }

    await hydrateGroupVariants(group);

    res.json(group);
    logger.info('Group found successfully', {req, result: Result.SUCCESS, params: {id}});
}

export const summary = async (req: UserRequest & LoggedRequest, res: Response, next: NextFunction): Promise<void> => {
    logger.info('Trying to get collection summary', {
        req,
        result: Result.IN_PROGRESS,
    });
    const statusList = Object.values(Status);
    const statusGroupConditions = statusList.reduce((acum, status) => ({
        ...acum,
        [status]: {$sum: {$cond: [{$eq: ['$pokemons.status', status]}, 1, 0]}},
    }), {});

    const conditions = ['isBootLeg', 'isOriginal', 'isVintage','withBox'];
    const countFields = conditions.reduce((acum, condition) => ({
        ...acum,
        [condition]: {$sum: {$cond: [`$pokemons.${condition}`, 1, 0]}},
    }), {});
    const result = await GroupModel.aggregate([
        {$match: {userId: req.user._id}},
        {$unwind: '$pokemons'},
        {
            $group: {
                _id: null,
                ...statusGroupConditions,
                ...countFields,
            },
        },
    ]);

    const defaultCounts = {};
    statusList.reduce((acum, status) => ({
        ...acum,
        [status]: 0
    }), defaultCounts);
    conditions.reduce((acum, condition) => ({
        ...acum,
        [condition]: 0
    }), defaultCounts);

    const summary = result.length > 0 ? result[0] : defaultCounts;

    res.json({
        ...summary,
        total: Object.keys(summary).reduce((acum, key) => {
            return statusList.some(status => status === key) ? summary[key] + acum : acum;
        }, 0)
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
                _id: new Types.ObjectId(id),
            },
            {
                $set: pokemonToUpdateQuery(pokemon)
            }, {new: true}).lean()
    } catch (error) {
        logger.error('Error found on updated pokemon', {
            req,
            error,
            params
        });
        return next(error)
    }

    await hydrateGroupVariants(updatedGroup);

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
