import Joi from "joi";
import { EventChecklist } from "./eventChecklist.interface";
import {checkExists} from "@consus/node-core";
import { EventChecklistModel } from "./eventChecklist.model";
import {metadataSchema, timemstampSchema, validateOwnership} from "@consus/node-core";

export const validateEventChecklistOwnership = validateOwnership(EventChecklistModel);
export const checkEventChecklistExists = checkExists(EventChecklistModel, "key");

const requiredFields = ["key","name"];

const schemaToUpdate = Joi.object({
    key: Joi.string(),
    name: Joi.string(),
    ...metadataSchema,
    ...timemstampSchema,
});

const schemaToCreate = schemaToUpdate.fork(requiredFields, field => field.required());

export const eventChecklistValidationSchema = (forCreation: boolean) => forCreation ? schemaToCreate : schemaToUpdate;
