import Joi from "joi";
import { MonthEvent } from "./monthEvent.interface";
import {checkExists} from "@consus/node-core";
import { MonthEventModel } from "./monthEvent.model";
import {metadataSchema, timemstampSchema, validateOwnership} from "@consus/node-core";

export const validateMonthEventOwnership = validateOwnership(MonthEventModel);
export const checkMonthEventExists = checkExists(MonthEventModel, "key");

const requiredFields = [
    'key',
    'month',
    'year',
    'featuredHours',
    'legendaryHours'
];

const pokemonsSchemaValidation = Joi.array().items(
    Joi.object({
        id: Joi.string().required(),
        description: Joi.string()
    })
)

const schemaToUpdate = Joi.object({
    key: Joi.string(),
    month: Joi.number().integer().min(1).max(12),
    year: Joi.number().integer().min(2000).max(2100),
    featuredHours: Joi.array().items(
        Joi.object({
            name: Joi.string().required(),
            startDate: Joi.date(),
            endDate: Joi.date(),
            pokemons: pokemonsSchemaValidation,
            bonusType: Joi.string().valid('exp', 'evolution', 'stardust', 'candy')
        })
    ),
    legendaryHours: Joi.array().items(
        Joi.object({
            name: Joi.string().required(),
            startDate: Joi.date(),
            endDate: Joi.date(),
            pokemons: pokemonsSchemaValidation,
        })
    ),
    ...metadataSchema,
    ...timemstampSchema,
});

const schemaToCreate = schemaToUpdate.fork(requiredFields, field => field.required());

export const monthEventValidationSchema = (forCreation: boolean) => forCreation ? schemaToCreate : schemaToUpdate;
