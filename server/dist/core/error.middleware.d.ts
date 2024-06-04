import { NextFunction, Response } from "express";
import { ApiLogger, LoggedRequest } from "@consus/node-core";
export declare const createPokemonCollectionApiErrorHandler: (logger: ApiLogger) => (error: Error, req: LoggedRequest, res: Response, next: NextFunction) => Response;
