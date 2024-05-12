"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const compression_1 = __importDefault(require("compression"));
const body_parser_1 = __importDefault(require("body-parser"));
const mongo_1 = require("./core/mongo");
const cors_1 = __importDefault(require("cors"));
const config_1 = require("./core/config");
const logger_1 = require("./core/logger");
const node_core_1 = require("@consus/node-core");
const node_core_2 = require("@consus/node-core");
const error_middleware_1 = require("./core/error.middleware");
const path = __importStar(require("path"));
const group_router_1 = require("./group/group.router");
const provider_router_1 = require("./provider/provider.router");
const user_router_1 = require("./user/user.router");
const generation_router_1 = require("./generations/generation.router");
const contact_router_1 = require("./contact/contact.router");
const collection_router_1 = require("./collection/collection.router");
const pokemon_router_1 = require("./pokemon/pokemon.router");
const app = (0, express_1.default)();
(0, mongo_1.connectToMongo)();
const baseUrl = '/poke-collection';
const apiBaseUrl = `${baseUrl}/api`;
app.use(node_core_1.logId);
app.use((0, cors_1.default)({ credentials: true, origin: true, exposedHeaders: 'X-Total-Count' }));
app.use((0, compression_1.default)());
app.use(body_parser_1.default.urlencoded({ extended: false }));
app.use(body_parser_1.default.json({ limit: '50mb' }));
app.use(`${apiBaseUrl}/users`, user_router_1.userRouter);
app.use(`${apiBaseUrl}/pokes`, pokemon_router_1.pokemonRouter);
app.use(`${apiBaseUrl}/collections`, collection_router_1.collectionRouter);
app.use(`${apiBaseUrl}/providers`, provider_router_1.providerRouter);
app.use(`${apiBaseUrl}/groups`, group_router_1.groupRouter);
app.use(`${apiBaseUrl}/generations`, generation_router_1.generationRouter);
app.use(`${apiBaseUrl}/contact`, contact_router_1.contactRouter);
app.get(`${apiBaseUrl}/health`, (_, res) => {
    res.json({ status: "UP" });
});
app.use(express_1.default.static(path.join(__dirname, '../../client/build')));
app.use([`/`, baseUrl], express_1.default.static(path.join(__dirname, '../../client/build')));
app.get(`**`, (req, res) => {
    res.sendFile(path.join(__dirname, '../../client/build/index.html'));
});
app.use((0, node_core_2.createErrorHandlerMiddleware)(logger_1.logger));
app.use((0, error_middleware_1.createPokemonCollectionApiErrorHandler)(logger_1.logger));
(0, node_core_2.uncaughtExceptionHandler)(logger_1.logger);
app.listen(config_1.config.port, () => {
    logger_1.logger.info(`App listening in port: ${config_1.config.port}`, {
        action: 'SERVER_START',
        result: node_core_1.Result.SUCCESS,
        params: {
            mode: process.env.NODE_ENV || 'development',
        }
    });
});
//# sourceMappingURL=app.js.map