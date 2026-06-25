import {ApiController, apiLogging} from "@consus/node-core";
import {logger} from "../core/logger";
import {TomyVariantModel} from "./tomyVariant.model";

export const tomyVariantController = ApiController(TomyVariantModel, {
    created: 'Tomy variant created',
    updated: 'Tomy variant updated',
    removed: 'Tomy variant removed',
    notFound: 'Tomy variant not found',
}, apiLogging(logger, 'Tomy Variant'));
