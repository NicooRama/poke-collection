import Joi from "joi";
import {checkExists} from "@consus/node-core";
import { EventChecklistModel } from "./eventChecklist.model";
import {metadataSchema, timemstampSchema, validateOwnership} from "@consus/node-core";

export const validateEventChecklistOwnership = validateOwnership(EventChecklistModel);
export const checkEventChecklistExists = checkExists(EventChecklistModel, "key");

const requiredFields = ["key","name"];

const eventPokemonSchema = Joi.array().items(Joi.object({
    id: Joi.alternatives().try(Joi.string(), Joi.number()).required(),
    description: Joi.string().allow(''),
    pokemon: Joi.object(),
    shinyAvailable: Joi.boolean(),
    shinyBoost: Joi.boolean()
})).required();
const schemaToUpdate = Joi.object({
    key: Joi.string(),
    name: Joi.string(),
    commons: Joi.object().keys({
        pokemons: eventPokemonSchema,
    }),
    biomes: Joi.array().items(Joi.object({
        name: Joi.string().required(),
        schedules: Joi.array().items(Joi.array().items(Joi.string())),
        pokemons: eventPokemonSchema,
    })),
    raids: Joi.array().items(Joi.object({
        level: Joi.number().required(),
        schedules: Joi.array().items(Joi.array().items(Joi.string())),
        pokemons: eventPokemonSchema,
    })),
    eggs: Joi.array().items(Joi.object({
        km: Joi.number().required(),
        pokemons: eventPokemonSchema,
    })),
    unowns: Joi.object().keys({
        pokemons: eventPokemonSchema,
    }),
    ...metadataSchema,
    ...timemstampSchema,
});

const schemaToCreate = schemaToUpdate.fork(requiredFields, field => field.required());

export const eventChecklistValidationSchema = (forCreation: boolean) => forCreation ? schemaToCreate : schemaToUpdate;
