import {ApiController, apiLogging, LoggedRequest, MongoRequest, UserRequest} from "@consus/node-core";
import {CollectionModel} from "./collection.model";
import {collectionMessages} from "./collection.messages";
import {logger} from "../core/logger";
import {NextFunction, Response} from "express";
import {PokemonFromCollection} from "./collection.interface";
import {log} from "winston";

export const collectionController: any = ApiController(CollectionModel, {
    created: collectionMessages.SAVE_SUCCESSFULLY,
    updated: collectionMessages.UPDATED_SUCCESSFULLY,
    removed: collectionMessages.REMOVED_SUCCESSFULLY,
    notFound: collectionMessages.NOT_FOUND,
}, apiLogging(logger, 'Collection'));

const pokemonFromCollectionLogging = apiLogging(logger, 'PokemonFromCollection');

collectionController.updatePokemon = async (req: LoggedRequest & MongoRequest & UserRequest, res: Response, next: NextFunction): Promise<void> => {
    const {collectionId, pokemonId} = req.params;
    const { region, variant, quantity} = req.body as PokemonFromCollection;
    const logParams = {...req.params, ...req.body};

    const userId = req.user._id;

    const query = {
        collectionId,
        id: pokemonId,
        userId,
        region,
        variant,
    }

    const update = {
        $set: {
            ...query,
            quantity
        }
    }

    //TODO find or replace


}

