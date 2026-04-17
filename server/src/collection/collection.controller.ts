import {ApiController, apiLogging, LoggedRequest, MongoRequest, success, UserRequest} from "@consus/node-core";
import {CollectionModel} from "./collection.model";
import {collectionMessages} from "./collection.messages";
import {logger} from "../core/logger";
import {NextFunction, Response} from "express";
import {PokemonFromCollection} from "./collection.interface";
import {PokemonFromCollectionModel} from "./pokemon/pokemonFromCollection.model";
import {pokemonFromCollectionMessages} from "./pokemon/pokemonFromCollection.messages";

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

