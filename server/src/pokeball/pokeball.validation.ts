import Joi from 'joi';
import { metadataSchema, timemstampSchema } from '@consus/node-core';

export const pokeballValidationSchema = Joi.object({
    name: Joi.string().required(),
    key: Joi.string().required(),
    image: Joi.string().required(),
    ...metadataSchema,
    ...timemstampSchema,
});
