import {Document, model, Schema} from 'mongoose';
import {ApiKey} from "./apiKey.interface";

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
