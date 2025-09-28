import {ApiController, apiLogging, LoggedRequest, MongoRequest, UserRequest} from "@consus/node-core";
import {NextFunction, Response} from "express";
import {logger} from "../../core/logger";
import {ShadowPokemonService} from "./shadowPokemon.service";
import {ShadowPokemon} from "./shadowPokemon.interface";
import { ShadowPokemonModel } from "./shadowPokemon.model";

const loggingShadow = apiLogging(logger, 'Shadow Pokemon');

export const shadowPokemonController = ApiController(ShadowPokemonModel, {
    created: 'Shadow pokemon created',
    updated: 'Shadow pokemon updated',
    removed: 'Shadow pokemon removed',
    notFound: 'Shadow pokemon not found',
}, loggingShadow);
