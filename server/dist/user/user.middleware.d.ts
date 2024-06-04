/// <reference types="express" />
export declare const validateToken: (req: import("@consus/node-core").UserRequest, res: import("express").Response<any, Record<string, any>>, next: import("express").NextFunction) => Promise<void>;
export declare const addUserToBody: (req: import("@consus/node-core").UserRequest, res: import("express").Response<any, Record<string, any>>, next: import("express").NextFunction) => Promise<void>;
export declare const addUserIdToQuery: (req: import("@consus/node-core").UserRequest & import("@consus/node-core").MongoRequest, res: import("express").Response<any, Record<string, any>>, next: import("express").NextFunction) => Promise<void>;
