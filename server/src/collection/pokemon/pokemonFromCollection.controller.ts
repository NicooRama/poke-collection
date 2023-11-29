import {ApiController, apiLogging} from "@consus/node-core";
import {PokemonFromCollectionModel} from "./pokemonFromCollection.model";
import {pokemonFromCollectionMessages} from "./pokemonFromCollection.messages";
import {logger} from "../../core/logger";

export const pokemonFromCollectionController = ApiController(PokemonFromCollectionModel, {
    created: '',
    updated: pokemonFromCollectionMessages.UPDATED_SUCCESSFULLY,
    removed: '',
    notFound: pokemonFromCollectionMessages.NOT_FOUND,
}, apiLogging(logger, 'PokemonFromCollection'));
