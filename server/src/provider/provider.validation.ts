import Joi from "joi";
import {metadataSchema, timemstampSchema} from "@consus/node-core";

export const providerValidationSchema = Joi.object({
    userId: Joi.string(),
    name: Joi.string(),
    searchPage: Joi.string(),
    ...metadataSchema,
    ...timemstampSchema,
});
