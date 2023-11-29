import express, { Request, Response } from 'express';
import compression from "compression";
import bodyParser from "body-parser";
import {connectToMongo} from "./core/mongo";
import cors from "cors";
import {config} from "./core/config";
import {logger} from "./core/logger";
import {logId, Result} from "@consus/node-core";
import {createErrorHandlerMiddleware, uncaughtExceptionHandler} from "@consus/node-core";
import {createPokemonCollectionApiErrorHandler} from "./core/error.middleware";

import * as path from "path";
import {groupRouter} from "./group/group.router";
import {providerRouter} from "./provider/provider.router";
import {userRouter} from "./user/user.router";
import { generationRouter } from './generations/generation.router';
import {contactRouter} from "./contact/contact.router";
import {collectionRouter} from "./collection/collection.router";
import {pokemonRouter} from "./pokemon/pokemon.router";

const app = express();
connectToMongo();

app.use(logId);
app.use(cors({credentials: true, origin: true, exposedHeaders: 'X-Total-Count'}));
app.use(compression());
app.use(bodyParser.urlencoded({extended: false}));
app.use(bodyParser.json({limit: '50mb'}));

app.use('/api/users', userRouter);
app.use('/api/pokes', pokemonRouter);
app.use('/api/collections', collectionRouter);
app.use('/api/providers', providerRouter);
app.use('/api/groups', groupRouter);
app.use('/api/generations', generationRouter);
app.use('/api/contact', contactRouter);
app.get("/api/health", (_, res) => {
    res.json({status: "UP"})
});

app.use(express.static(path.join(__dirname, '../../client/build')));
app.use(`/`, express.static(path.join(__dirname, '../../client/build')));

app.get(`**`, (req: Request, res: Response) => {
    res.sendFile(path.join(__dirname, '../../client/build/index.html'));
});


app.use(createErrorHandlerMiddleware(logger));
app.use(createPokemonCollectionApiErrorHandler(logger));
uncaughtExceptionHandler(logger);

app.listen(config.port, () => {
    logger.info(`App listening in port: ${config.port}`, {
        action: 'SERVER_START',
        result: Result.SUCCESS,
        params: {
            mode: process.env.NODE_ENV || 'development',
        }
    });
});

