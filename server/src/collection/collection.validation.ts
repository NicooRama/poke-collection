import Joi from "joi";
import {metadataSchema, timemstampSchema} from "@consus/node-core";

export const collectionValidationSchema = Joi.object({
    userId: Joi.string().required(),
    name: Joi.string().required(),
    description: Joi.string().allow(''),
    generation: Joi.number().required(),
    ...metadataSchema,
    ...timemstampSchema,
});
