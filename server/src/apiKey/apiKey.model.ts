import mongoose, {Document, model, Schema} from 'mongoose';
import {ApiKey} from "./apiKey.interface";
import {logger} from "../core/logger";
import {Result} from "@consus/node-core";

export const ApiKeySchema: Schema = new Schema(
    {
        keyHash: {type: String, required: true, unique: true, index: true},
        prefix: {type: String, required: true},
        name: {type: String, required: true},
        userId: {type: String, required: true, index: true},
        username: {type: String, required: true},
        isActive: {type: Boolean, default: true},
        lastUsedAt: {type: Date},
    },
    {timestamps: true}
);

ApiKeySchema.index({userId: 1, isActive: 1});

export const ApiKeyModel = model<ApiKey & Document>('ApiKey', ApiKeySchema, 'apiKeys');

/*
 * En producción la colección arrastra un índice único sobre `key`, un campo que
 * este modelo nunca tuvo: todas las keys se guardan con `key: null` y desde la
 * segunda choca (E11000). Se borra al conectar; si no existe no pasa nada.
 */
const LEGACY_INDEXES = ['key_1'];
mongoose.connection.once('open', async () => {
    for (const index of LEGACY_INDEXES) {
        try {
            await ApiKeyModel.collection.dropIndex(index);
            logger.info(`Dropped legacy apiKeys index ${index}`, {action: 'DROP_LEGACY_INDEX', result: Result.SUCCESS});
        } catch (error: any) {
            /* 27 = IndexNotFound; 26 = la colección todavía no existe. */
            if (error?.code !== 27 && error?.code !== 26) logger.error(`Error dropping legacy apiKeys index ${index}`, {error});
        }
    }
});
