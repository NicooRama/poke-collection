import {ApiError, apiLogging, LoggedRequest, MongoRequest, UserRequest} from "@consus/node-core";
import {logger} from "../core/logger";
import {NextFunction, Response} from 'express';
import {PokemonService} from "./pokemon.service";
import {PokemonOverviewService} from "./pokemonOverview.service";
import { regionTypes } from "./pokemon.interface";
import { CollectionModel } from "../collection/collection.model";
import { isCustomCollection } from "../collection/collection.custom";

const loggingPoke = apiLogging(logger, 'Pokemon');
const loggingChain = apiLogging(logger, 'Pokemon chain evolution');
const loggingChainIds = apiLogging(logger, 'Pokemon chain evolution ids');

const allByPokedex = async (req: LoggedRequest & MongoRequest & UserRequest, res: Response, next: NextFunction): Promise<void> => {
    loggingPoke.all.start(req);
    const {generation, collectionId} = req.params;
    const userId = req.user._id;
    
    // Get collection to determine if it's pokedex-based or generation-based
    const collection = await CollectionModel.findById(collectionId).lean();
    /* Una personalizada va por el camino de generación, que es el que recorta
       por `pokemonIds`, aunque haya quedado una pokédex de antes de editarla. */
    const isPokedexCollection = collection?.pokedexId !== undefined && collection?.pokedexId !== null && !isCustomCollection(collection);
    
    let pokemons;
    try {
        if (isPokedexCollection) {
            // Use pokedex-specific query for pokedex collections
            pokemons = await PokemonService.allByPokedexCollection(userId, collectionId, collection.pokedexId, req.mongoParams)
        } else {
            // Use generation-based query for traditional collections
            pokemons = await PokemonService.allByPokedex(userId, collectionId, collection?.generation || Number(generation), req.mongoParams)
        }
    } catch (e) {
        loggingPoke.all.error(req, e);
        return next(e);
    }

    let count = 0;
    try {
        if (isPokedexCollection) {
            count = await PokemonService.countAllByPokedexCollection(userId, collectionId, collection.pokedexId, req.mongoParams)
        } else {
            count = await PokemonService.countAllByPokedex(userId, collectionId, collection?.generation || Number(generation), req.mongoParams)
        }
    } catch (error) {
        loggingPoke.all.countError(req,error);
        return next(error);
    }

    res.setHeader('X-Total-Count', count);

    res.json(pokemons);
    loggingPoke.all.finish(req);
};

const groupByEvolutionChain = async (req: LoggedRequest & MongoRequest & UserRequest, res: Response, next: NextFunction): Promise<void> => {
    loggingChain.all.start(req);
    const {generation, collectionId} = req.params;
    const userId = req.user._id;
    let pokemons;
    try {
        pokemons = await PokemonService.groupByEvolutionChain(userId, collectionId, Number(generation), req.mongoParams)
    } catch (e) {
        loggingChain.all.error(req, e);
        return next(e);
    }

    let count = 0;
    try {
        count = await PokemonService.countGroupByEvolutionChain(userId, collectionId, Number(generation), req.mongoParams)
    } catch (error) {
        loggingChain.all.countError(req,error);
        return next(error);
    }

    res.setHeader('X-Total-Count', count);

    res.json(pokemons);
    loggingChain.all.finish(req);
}

const getEvolutionChainIds = async (req: LoggedRequest & MongoRequest & UserRequest, res: Response, next: NextFunction): Promise<void> => {
    loggingChainIds.all.start(req);
    const {generation, collectionId} = req.params;
    const userId = req.user._id;
    let ids: string[];
    try {
        ids = await PokemonService.getEvolutionChainIds(userId, collectionId, Number(generation), req.mongoParams)
    } catch (e) {
        loggingChainIds.all.error(req, e);
        return next(e);
    }
    ids = [...new Set(ids)];
    res.json(ids);
    loggingChainIds.all.finish(req);
};

export const getPokemons = async (req: LoggedRequest & MongoRequest & UserRequest, res: Response, next: NextFunction): Promise<void> => {
    loggingPoke.all.start(req);
    let pokemons;
    try {
        pokemons = await PokemonService.getPokemons(req.mongoParams)
    } catch (e) {
        loggingPoke.all.error(req, e);
        return next(e);
    }
    res.json(pokemons);
    loggingPoke.all.finish(req);
}

const getAllEvolutionChains = async (req: LoggedRequest & MongoRequest, res: Response, next: NextFunction): Promise<void> => {
    loggingChain.all.start(req);
    let chains;
    try {
        chains = await PokemonService.allEvolutionChains();
    } catch (e) {
        loggingChain.all.error(req, e);
        return next(e);
    }
    res.setHeader('X-Total-Count', chains.length);
    res.json(chains);
    loggingChain.all.finish(req);
};

const getEvolutionConditions = async (req: LoggedRequest & MongoRequest, res: Response, next: NextFunction): Promise<void> => {
    loggingPoke.all.start(req);
    const {id} = req.params;
    let evolutionConditions;
    try {
        evolutionConditions = await PokemonService.getEvolutionCondition(id)
    } catch (e) {
        loggingPoke.all.error(req, e);
        return next(e);
    }
    res.json(evolutionConditions);
}

const getOverview = async (req: LoggedRequest & MongoRequest, res: Response, next: NextFunction): Promise<void> => {
    loggingPoke.all.start(req);
    const {id} = req.params;
    let overview;
    try {
        overview = await PokemonOverviewService.getOverview(id);
    } catch (e: any) {
        /* Un id que no existe es un 404 de la PokeAPI, no un error nuestro: sin
           traducirlo llegaba al cliente como un 500 genérico. */
        if (e?.response?.status === 404) {
            return next(new ApiError(404, 'Pokémon no encontrado', 'Not Found'));
        }
        loggingPoke.all.error(req, e);
        return next(e);
    }
    res.json(overview);
    loggingPoke.all.finish(req);
};

const getEvolutionTree = async (req: LoggedRequest & MongoRequest, res: Response, next: NextFunction): Promise<void> => {
    loggingChain.all.start(req);
    const {id} = req.params;
    let tree;
    try {
        tree = await PokemonService.getEvolutionTree(id);
    } catch (e) {
        loggingChain.all.error(req, e);
        return next(e);
    }
    /* Sin cadena no es un error: hay pokémon que no evolucionan ni vienen de
       nada, y el cliente dibuja igual la ficha. */
    res.json(tree);
    loggingChain.all.finish(req);
};

const getRegions = async (req: LoggedRequest & MongoRequest & UserRequest, res: Response, next: NextFunction): Promise<void> => {
    loggingPoke.all.start(req);
    res.json(regionTypes);
    loggingPoke.all.finish(req);
}

export const pokemonController = {
    groupByEvolutionChain,
    getEvolutionChainIds,
    getAllEvolutionChains,
    allByPokedex,
    getPokemons,
    getEvolutionConditions,
    getOverview,
    getEvolutionTree,
    getRegions
}
