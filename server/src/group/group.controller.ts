import {ApiError, LoggedRequest, Result, UserRequest} from "@consus/node-core";
import {NextFunction, Response} from "express";
import {logger} from "../core/logger";
import {GroupModel} from "./group.model";
import {groupMessages} from "./group.messages";
import {Types} from "mongoose";
import {Status} from "./group.interface";
import {hydrateGroupsVariants, hydrateGroupVariants} from "./group.hydrate";
import {FigureStateModel} from "./figureState.model";
import {catalogMatch, FIGURE_STATE_FIELDS, findCatalogGroup, normalizeFilters, withUserStates} from "./group.catalog";

// Only the catalog id and status are persisted on a figure variant; strip any
// hydrated catalog fields (name, images, ...) that the client may echo back.
const toVariantStatusRecords = (variants: any): any =>
    Array.isArray(variants)
        ? variants
            .filter((variant: any) => variant && variant.variantId)
            .map((variant: any) => ({variantId: variant.variantId, status: variant.status}))
        : variants;

/** El `$set` del estado: solo los campos del usuario, y de las variantes solo `{variantId, status}`. */
const pokemonToStateUpdate = (pokemon: any): any => {
    const update = {};
    FIGURE_STATE_FIELDS.forEach((key) => {
        if (pokemon[key] !== null && pokemon[key] !== undefined) {
            update[key] = key === 'variants' ? toVariantStatusRecords(pokemon[key]) : pokemon[key];
        }
    });
    return update;
}

export const all = async (req: LoggedRequest, res: Response, next: NextFunction): Promise<void> => {
    logger.info('Trying to get groups', {req, result: Result.IN_PROGRESS});
    const {query, projection, sort, skip, limit} = (req as any).mongoParams;
    const userId = (req as any).user?._id;

    let groups;
    let count;
    try {
        const page: any[] = [];
        if (!isNaN(skip)) page.push({$skip: skip});
        if (!isNaN(limit)) page.push({$limit: limit});
        if (projection && Object.keys(projection).length) page.push({$project: projection});

        const [result] = await GroupModel.aggregate([
            {$match: catalogMatch},
            ...withUserStates(userId),
            {$match: normalizeFilters(query)},
            {$sort: sort && Object.keys(sort).length ? {...sort, _id: 1} : {order: 1, _id: 1}},
            {$facet: {items: page.length ? page : [{$match: {}}], total: [{$count: 'count'}]}},
        ]);
        groups = result.items;
        count = result.total[0]?.count || 0;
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
        group = await findCatalogGroup(id, (req as any).user?._id, projection);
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
        {$match: catalogMatch},
        ...withUserStates(req.user?._id),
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

export const updatePokemon = async (req: LoggedRequest & UserRequest, res: Response, next: NextFunction) => {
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
        const exists = await GroupModel.exists({...catalogMatch, _id: new Types.ObjectId(id), 'pokemons.name': pokemonName});
        if (!exists) {
            return next(new ApiError(404, groupMessages.NOT_FOUND, 'Not Found'));
        }
        await FigureStateModel.updateOne(
            {userId: req.user._id, pokemonName},
            {$set: pokemonToStateUpdate(pokemon)},
            {upsert: true},
        );
        updatedGroup = await findCatalogGroup(id, req.user._id);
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
