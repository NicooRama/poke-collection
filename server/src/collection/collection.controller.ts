import {ApiController, apiLogging, LoggedRequest, MongoRequest, success, UserRequest} from "@consus/node-core";
import {CollectionModel} from "./collection.model";
import {collectionMessages} from "./collection.messages";
import {logger} from "../core/logger";
import {NextFunction, Response} from "express";
import {PokemonFromCollection} from "./collection.interface";
import {PokemonFromCollectionModel} from "./pokemon/pokemonFromCollection.model";
import {pokemonFromCollectionMessages} from "./pokemon/pokemonFromCollection.messages";
import {buildCollectionExport} from "./collection.export.service";
import {formatAsCsv, formatAsGsheet, formatAsXlsx} from "./collection.export.formatter";

export const collectionController: any = ApiController(CollectionModel, {
    created: collectionMessages.SAVE_SUCCESSFULLY,
    updated: collectionMessages.UPDATED_SUCCESSFULLY,
    removed: collectionMessages.REMOVED_SUCCESSFULLY,
    notFound: collectionMessages.NOT_FOUND,
}, apiLogging(logger, 'Collection'));

const pokemonFromCollectionLogging = apiLogging(logger, 'PokemonFromCollection');

collectionController.updatePokemon = async (req: LoggedRequest & MongoRequest & UserRequest, res: Response, next: NextFunction): Promise<void> => {
    const {collectionId, id: pokemonId} = req.params;
    const {
        region,
        variant,
        variants = {},
        quantity,
        observations,
        status,
        gender,
        form,
        isFromGo,
        alpha,
    } = req.body as PokemonFromCollection;

    pokemonFromCollectionLogging.create.start(req);

    const userId = req.user._id;

    const query = {
        collectionId,
        id: pokemonId,
        userId,
        region,
        variant,
        gender,
        form
    }

    const update = {
        $set: {
            ...query,
            variants,
            quantity,
            observations,
            status,
            gender,
            form,
            isFromGo,
            alpha,
        }
    }

    const updatedPokemon = await PokemonFromCollectionModel.findOneAndUpdate(query, update, {
        new: true,
        upsert: true,
    }).lean();

    res.json(success(pokemonFromCollectionMessages.UPDATED_SUCCESSFULLY, updatedPokemon));
}

collectionController.exportCollection = async (req: LoggedRequest & UserRequest, res: Response, next: NextFunction): Promise<void> => {
    const { id: collectionId } = req.params;
    const format = (req.query.format as string) || 'json';
    const userId = req.user._id;

    const data = await buildCollectionExport(collectionId, String(userId));

    if (!data) {
        res.status(404).json({ message: collectionMessages.NOT_FOUND });
        return;
    }

    const safeName = (data.collection as any).name?.replace(/[^a-z0-9_\-]/gi, '_') || collectionId;

    if (format === 'csv') {
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', `attachment; filename="${safeName}.csv"`);
        res.send(formatAsCsv(data));
        return;
    }

    if (format === 'xlsx') {
        const buffer = await formatAsXlsx(data);
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename="${safeName}.xlsx"`);
        res.send(buffer);
        return;
    }

    if (format === 'gsheet') {
        const buffer = await formatAsGsheet(data);
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename="${safeName}.xlsx"`);
        res.send(buffer);
        return;
    }

    console.log(data.pokemonPokeballs)

    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename="${safeName}.json"`);
    res.send(JSON.stringify(data, null, 2));
}

