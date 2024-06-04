/// <reference types="express" />
import Joi from "joi";
export declare const validatePokemonOwnership: (req: import("@consus/node-core").UserRequest, res: import("express").Response<any, Record<string, any>>, next: import("express").NextFunction) => Promise<void>;
export declare const checkPokemonExists: (req: import("@consus/node-core").UserRequest, res: import("express").Response<any, Record<string, any>>, next: import("express").NextFunction) => Promise<void>;
export declare const pokemonValidationSchema: (forCreation: boolean) => Joi.ObjectSchema<any>;
