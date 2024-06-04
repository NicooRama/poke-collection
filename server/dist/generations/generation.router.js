"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generationRouter = void 0;
const express_1 = require("express");
const node_core_1 = require("@consus/node-core");
const logger_1 = require("../core/logger");
const generation_model_1 = require("./generation.model");
exports.generationRouter = (0, express_1.Router)();
const generationController = (0, node_core_1.ApiController)(generation_model_1.GenerationModel, {
    created: '',
    updated: '',
    removed: '',
    notFound: '',
}, (0, node_core_1.apiLogging)(logger_1.logger, 'Generation'));
exports.generationRouter.get('', [node_core_1.parseQueryParams], generationController.all);
//# sourceMappingURL=generation.router.js.map