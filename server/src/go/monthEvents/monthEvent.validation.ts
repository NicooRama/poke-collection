import Joi from "joi";
import { MonthEventModel } from "./monthEvent.model";
import {metadataSchema, timemstampSchema, validateOwnership} from "@consus/node-core";
import { EventBonusType, EventCommunityType, EventType } from "./monthEvent.types";

export const validateMonthEventOwnership = validateOwnership(MonthEventModel);

const requiredFields = [
    'name',
    'startDate',
    'endDate',
    'type'
];

const eventPokemonSchema = Joi.object({
    id: Joi.string().required(),
    description: Joi.string().allow(''),
    shinyAvailable: Joi.boolean(),
    shinyBoost: Joi.boolean()
});

const eventBonusSchema = Joi.object({
    _id: Joi.string().optional(),
    type: Joi.string().valid(...Object.values(EventBonusType)).required(),
    multiplier: Joi.number().required()
});

const raidSchema = Joi.object({
    pokemon: eventPokemonSchema.required(),
    level: Joi.number().integer().min(1).max(6)
});

const eggSchema = Joi.object({
    pokemon: eventPokemonSchema.required(),
    kms: Joi.number().valid(2, 5, 7, 10, 12)
});

const fieldResearchSchema = Joi.object({
    pokemon: eventPokemonSchema.required(),
    research: Joi.string().allow('', null)
});


const eventSchema = Joi.object({
    name: Joi.string().required(),
    startDate: Joi.date().required(),
    endDate: Joi.date().required(),
    type: Joi.string().valid(...Object.values(EventType)).required(),
    pokemons: Joi.array().items(eventPokemonSchema),
    bonus: eventBonusSchema,
    communityType: Joi.string().valid(...Object.values(EventCommunityType)),
    bonuses: Joi.array().items(eventBonusSchema),
    fieldResearches: Joi.array().items(fieldResearchSchema),
    raids: Joi.array().items(raidSchema),
    eggs: Joi.array().items(eggSchema),
    incense: Joi.array().items(eventPokemonSchema),
    lure: Joi.array().items(eventPokemonSchema),
    wilds: Joi.array().items(eventPokemonSchema),
    snapshots: Joi.array().items(eventPokemonSchema),
    ...metadataSchema,
    ...timemstampSchema,
});

const schemaToCreate = eventSchema.fork(requiredFields, field => field.required());

export const monthEventValidationSchema = (forCreation: boolean) => forCreation ? schemaToCreate : eventSchema;
