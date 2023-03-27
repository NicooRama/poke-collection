import {Router} from "express";
import {ApiController, apiLogging, parseQueryParams} from "@consus/node-core";
import {logger} from "../core/logger";
import {GenerationModel} from "./generation.model";

export const generationRouter = Router();

const generationController = ApiController(GenerationModel, {
    created: '',
    updated: '',
    removed: '',
    notFound: '',
}, apiLogging(logger, 'Generation'));

generationRouter.get('', [parseQueryParams], generationController.all);
