import { LoggedRequest } from "@consus/node-core";
import { NextFunction, Response } from "express";
export declare const updatePokemon: (req: LoggedRequest, res: Response, next: NextFunction) => Promise<void>;
