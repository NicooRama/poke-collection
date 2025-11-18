import Joi from 'joi';
import { metadataSchema, timemstampSchema } from '@consus/node-core';

export const pokemonPokeballsValidationSchema = Joi.object({
    pokemonId: Joi.number().required(),
    gender: Joi.string().valid('male', 'female', null).allow(null),
    variant: Joi.string().valid('normal', 'shiny').required(),
    formName: Joi.string().allow(null, ''),
    pokeballKeys: Joi.array().items(Joi.string().required()).min(1).required(),
    ...metadataSchema,
    ...timemstampSchema,
});
