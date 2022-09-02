import Joi from "joi";
import {metadataSchema, timemstampSchema} from "@consus/node-core";

export const providerValidationSchema = Joi.object({
    name: Joi.string(),
    searchPage: Joi.string(),
    ...metadataSchema,
    ...timemstampSchema,
});
