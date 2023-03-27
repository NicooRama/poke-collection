import { Document, Schema } from 'mongoose';
import { Contact } from "./contact.interface";
export declare const ContactSchema: Schema;
export declare const ContactModel: import("mongoose").Model<Contact & Document<any, any, any>, {}, {}>;
