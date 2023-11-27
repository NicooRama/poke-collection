import Joi from "joi";
import {metadataSchema, timemstampSchema} from "@consus/node-core";

export const pokemonFromCollectionValidationSchema = Joi.object({
    id: Joi.string().required(),
    collectionId: Joi.string().required(),
    userId: Joi.string().required(),
    region: Joi.string().required(),
    variant: Joi.string().required(),
    quantity: Joi.number().required(),
    ...metadataSchema,
    ...timemstampSchema,
});
