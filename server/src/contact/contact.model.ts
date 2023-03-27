import {Document, model, Schema} from 'mongoose';
import {Contact} from "./contact.interface";

export const ContactSchema: Schema = new Schema(
    {
        email: String,
        reason: String,
        description: String,
        answered: {
            type: Boolean,
            default: false,
        }
    }
);


export const ContactModel = model<Contact & Document>('Contact', ContactSchema, 'contacts');

