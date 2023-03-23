import Joi from "joi";
import {metadataSchema, timemstampSchema} from "@consus/node-core";

const requiredFields = ['email', 'reason', 'description'];

//TODO: agregar limite de reclamos

const schemaToUpdate = Joi.object({
    email: Joi.string().max(100),
    reason: Joi.string().max(100),
    description: Joi.string().max(1000),
    ...metadataSchema,
    ...timemstampSchema,
});

const schemaToCreate = schemaToUpdate.fork(requiredFields, field => field.required());

export const contactValidationSchema = (forCreation: boolean) => forCreation ? schemaToCreate : schemaToUpdate;
