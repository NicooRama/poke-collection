import {Document, model, Schema} from 'mongoose';
import {UserFilter} from "./userFilter.interface";

export const UserFilterSchema: Schema = new Schema(
    {
        userId: {
            type: String,
            required: true,
        },
        filter: {
            type: String,
            required: true,
        },
        name: {
            type: String,
            trim: true,
            default: "",
        },
    },
    {
        timestamps: true,
    }
);

UserFilterSchema.index({ userId: 1 });

export const UserFilterModel = model<UserFilter & Document>('UserFilter', UserFilterSchema, 'userFilters');
