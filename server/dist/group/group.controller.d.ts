import { LoggedRequest, UserRequest } from "@consus/node-core";
import { NextFunction, Response } from "express";
export declare const summary: (req: UserRequest & LoggedRequest, res: Response, next: NextFunction) => Promise<void>;
export declare const updatePokemon: (req: LoggedRequest, res: Response, next: NextFunction) => Promise<void>;
