import {Document, model, Schema} from 'mongoose';
import {Provider} from "./provider.interface";

export const ProviderSchema: Schema = new Schema(
    {
        userId: String,
        name: String,
        searchPage: String,
    }
);


export const ProviderModel = model<Provider & Document>('Provider', ProviderSchema, 'providers');

