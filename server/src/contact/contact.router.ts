import {Router} from "express";
import {apiLogging, validateBody} from "@consus/node-core";
import {ApiController} from "@consus/node-core";
import {ContactModel} from "./contact.model";
import {contactValidationSchema} from "./contact.validation";
import {contactMessages} from "./contact.messages";
import {ContactController} from "./contact.controller";
import {logger} from "../core/logger";

export const contactRouter = Router();

const contactController = ApiController(ContactModel, {
    created: contactMessages.SAVE_SUCCESSFULLY,
    updated: '',
    removed: '',
    notFound: '',
}, apiLogging(logger, 'Contact'));

contactRouter.post('', [validateBody(contactValidationSchema(true))], contactController.create);
contactRouter.get('/reasons', [], ContactController.reasons);
