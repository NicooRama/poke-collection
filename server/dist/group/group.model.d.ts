import { Document, Schema } from 'mongoose';
import { Group } from "./group.interface";
export declare const GroupSchema: Schema;
export declare const GroupModel: import("mongoose").Model<Group & Document<any, any, any>, {}, {}>;
