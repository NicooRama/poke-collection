import express, { Request, Response } from 'express';
import compression from "compression";
import bodyParser from "body-parser";
import {connectToMongo} from "./core/mongo";
import {apiRateLimit, bodyParserErrorMiddleware, corsMiddleware, helmetMiddleware} from "./core/security";
import {config} from "./core/config";
import {logger} from "./core/logger";
import {auth0ErrorMiddleware, logId, Result} from "@consus/node-core";
import {createErrorHandlerMiddleware, uncaughtExceptionHandler} from "@consus/node-core";
import {createPokemonCollectionApiErrorHandler} from "./core/error.middleware";

import * as path from "path";
import {groupRouter} from "./group/group.router";
import {providerRouter} from "./provider/provider.router";
import {userRouter} from "./user/user.router";
import { generationRouter } from './generations/generation.router';
import {contactRouter} from "./contact/contact.router";
import {collectionRouter} from "./collection/collection.router";
import { pokeballRouter } from './pokeball/pokeball.router';
import { pokemonPokeballsRouter } from './pokemon-pokeballs/pokemonPokeballs.router';
import {pokemonRouter} from "./pokemon/pokemon.router";
import {pokedexRouter} from "./pokedex/pokedex.router";
import {goBattleRouter} from "./go/goBattle.router";
import {eventChecklistRouter} from "./go/eventChecklists/eventChecklist.router";
import {userEventChecklistRouter} from "./go/eventChecklists/userEventChecklist/userEventChecklist.router";
import {roleRouter} from "./user/roles/role.router";
import {monthEventRouter} from "./go/monthEvents/monthEvent.router";
import {userMonthEventRouter} from './go/monthEvents/userMonthEvent/userMonthEvent.router';
import { dynamaxPokemonRouter } from './go/dynamax/dynamaxPokemon.router';
import { shadowPokemonRouter } from './go/shadow/shadowPokemon.router';
import { userFilterRouter } from './go/userFilter/userFilter.router';
import { pokemonFormRouter } from './pokemon-form/pokemonForm.router';
import {tomyVariantRouter} from "./tomy/tomyVariant.router";
import {apiKeyRouter} from "./apiKey/apiKey.router";
import {gameRouter} from "./game/game.router";
import {goCollectionRouter} from "./go/collection/goCollection.router";
import {scheduleGoCatalogSync} from "./go/collection/goCatalog.cron";

const app = express();
connectToMongo();

const baseUrl = '/poke-collection';
const apiBaseUrl = `${baseUrl}/api`;

/* En producción hay un proxy adelante (nginx, y la red de Docker): se le cree el
   X-Forwarded-For solo a ese, así el rate limit ve la IP real y no se puede falsear. */
app.set('trust proxy', 'loopback, uniquelocal');

app.use(logId);
app.use(helmetMiddleware);
app.use(corsMiddleware);
app.use(compression());
app.use(bodyParser.urlencoded({extended: false, limit: '1mb'}));
app.use(bodyParser.json({limit: '5mb'}));

app.use(apiBaseUrl, apiRateLimit);

app.use(`${apiBaseUrl}/users`, userRouter);
app.use(`${apiBaseUrl}/user/roles`, roleRouter);
app.use(`${apiBaseUrl}/pokes`, pokemonRouter);
app.use(`${apiBaseUrl}/pokedexes`, pokedexRouter);
app.use(`${apiBaseUrl}/pokeballs`, pokeballRouter);
app.use(`${apiBaseUrl}/pokemon-pokeballs`, pokemonPokeballsRouter);
app.use(`${apiBaseUrl}/go/event-checklist`, eventChecklistRouter);
app.use(`${apiBaseUrl}/go/month-events`, monthEventRouter);
app.use(`${apiBaseUrl}/go/user/event-checklist`, userEventChecklistRouter);
app.use(`${apiBaseUrl}/go/user/month-events`, userMonthEventRouter);
app.use(`${apiBaseUrl}/go/battle`, goBattleRouter);
app.use(`${apiBaseUrl}/go/dynamax`, dynamaxPokemonRouter);
app.use(`${apiBaseUrl}/go/shadow`, shadowPokemonRouter);
app.use(`${apiBaseUrl}/go/user/filters`, userFilterRouter);
app.use(`${apiBaseUrl}/go/collection`, goCollectionRouter);
app.use(`${apiBaseUrl}/pokemon-forms`, pokemonFormRouter);
app.use(`${apiBaseUrl}/collections`, collectionRouter);
app.use(`${apiBaseUrl}/providers`, providerRouter);
app.use(`${apiBaseUrl}/groups`, groupRouter);
app.use(`${apiBaseUrl}/tomy-variants`, tomyVariantRouter);
app.use(`${apiBaseUrl}/generations`, generationRouter);
app.use(`${apiBaseUrl}/api-keys`, apiKeyRouter);
app.use(`${apiBaseUrl}/games`, gameRouter);
app.use(`${apiBaseUrl}/contact`, contactRouter);
app.get(`${apiBaseUrl}/health`, (_, res) => {
    res.json({status: "UP"})
});

app.use(express.static(path.join(__dirname, '../../client/build')));
app.use(baseUrl, express.static(path.join(__dirname, '../../client/build')));

app.get(`**`, (req: Request, res: Response) => {
    res.sendFile(path.join(__dirname, '../../client/build/index.html'));
});


app.use(bodyParserErrorMiddleware);
app.use(auth0ErrorMiddleware);
app.use(createErrorHandlerMiddleware(logger));
app.use(createPokemonCollectionApiErrorHandler(logger));
uncaughtExceptionHandler(logger);

/* En los tests la app se usa con supertest, sin puerto: si escuchara, las suites chocarían. */
if (!process.env.VERCEL && process.env.NODE_ENV !== 'test') {
    scheduleGoCatalogSync();
    app.listen(config.port, () => {
        logger.info(`App listening in port: ${config.port}`, {
            action: 'SERVER_START',
            result: Result.SUCCESS,
            params: {
                mode: process.env.NODE_ENV || 'development',
            }
        });
    });
}

export default app;

