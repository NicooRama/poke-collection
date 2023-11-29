import Joi from "joi";
import {Pokemon} from "./pokemon.interface";
import {checkExists} from "@consus/node-core";
import {PokemonModel} from "./pokemon.model";
import {metadataSchema, timemstampSchema, validateOwnership} from "@consus/node-core";

export const validatePokemonOwnership = validateOwnership(PokemonModel);
export const checkPokemonExists = checkExists(PokemonModel, 'name');

const requiredFields = [];

const schemaToUpdate = Joi.object({
    ...metadataSchema,
    ...timemstampSchema,
});

const schemaToCreate = schemaToUpdate.fork(requiredFields, field => field.required());

export const pokemonValidationSchema = (forCreation: boolean) => forCreation ? schemaToCreate : schemaToUpdate;
