import {Document, model, Schema} from "mongoose";
import {Role} from "./role.interface";

export const RoleSchema: Schema = new Schema(
    {
        userId: String,
        role: String,
    }
)

export const RoleModel = model<Role & Document>('Role', RoleSchema, 'roles');

