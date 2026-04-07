import { Document, model, Schema } from 'mongoose';

interface ApiCache {
    key: string;
    value: any;
}

const ApiCacheSchema: Schema = new Schema(
    {
        key: { type: String, required: true, unique: true, index: true },
        value: { type: Schema.Types.Mixed, required: true },
    },
    { timestamps: true }
);

export const ApiCacheModel = model<ApiCache & Document>('ApiCache', ApiCacheSchema, 'apiCache');
