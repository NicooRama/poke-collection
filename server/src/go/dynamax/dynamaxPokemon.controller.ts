import {ApiController, apiLogging, LoggedRequest, MongoRequest, UserRequest} from "@consus/node-core";
import {NextFunction, Response} from "express";
import {logger} from "../../core/logger";
import {DynamaxPokemonService} from "./dynamaxPokemon.service";
import {DynamaxPokemon} from "./dynamaxPokemon.interface";
import { DynamaxPokemonModel } from "./dynamaxPokemon.model";

const loggingDynamax = apiLogging(logger, 'Dynamax Pokemon');

export const dynamaxPokemonController = ApiController(DynamaxPokemonModel, {
    created: 'Dynamax pokemon created',
    updated: 'Dynamax pokemon updated',
    removed: 'Dynamax pokemon removed',
    notFound: 'Dynamax pokemon not found',
}, loggingDynamax);
