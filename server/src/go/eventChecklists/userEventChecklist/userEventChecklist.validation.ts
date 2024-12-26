import Joi from "joi";
import {metadataSchema, timemstampSchema} from "@consus/node-core";
import {Status} from "../../../group/group.interface";

export const userEventChecklistValidationSchema = Joi.object({
    id: Joi.number().required(),
    description: Joi.string().allow('', null).required(),
    status: Joi.string().valid(...Object.values(Status)),
    quantity: Joi.number(),
    desiredQuantity: Joi.number(),
    ...metadataSchema,
    ...timemstampSchema,
});

