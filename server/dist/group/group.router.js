"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.groupRouter = void 0;
const express_1 = require("express");
const node_core_1 = require("@consus/node-core");
const node_core_2 = require("@consus/node-core");
const node_core_3 = require("@consus/node-core");
const group_model_1 = require("./group.model");
const group_validation_1 = require("./group.validation");
const group_messages_1 = require("./group.messages");
const logger_1 = require("../core/logger");
const group_controller_1 = require("./group.controller");
const apikey_middleware_1 = require("../core/apikey.middleware");
exports.groupRouter = (0, express_1.Router)();
const groupController = (0, node_core_3.ApiController)(group_model_1.GroupModel, {
    created: group_messages_1.groupMessages.SAVE_SUCCESSFULLY,
    updated: group_messages_1.groupMessages.UPDATED_SUCCESSFULLY,
    removed: group_messages_1.groupMessages.REMOVED_SUCCESSFULLY,
    notFound: group_messages_1.groupMessages.NOT_FOUND,
}, (0, node_core_3.apiLogging)(logger_1.logger, 'Group'));
exports.groupRouter.use(apikey_middleware_1.apiKeyValidator);
exports.groupRouter.post('', [(0, node_core_1.validateBody)(group_validation_1.groupValidationSchema)], groupController.create);
exports.groupRouter.patch('/:id/:pokemonName', [], group_controller_1.updatePokemon);
exports.groupRouter.get('', [node_core_2.parseQueryParams], groupController.all);
exports.groupRouter.get('/:id', [node_core_2.parseQueryParams], groupController.find);
exports.groupRouter.patch('/:id', [(0, node_core_1.validateBody)(group_validation_1.groupValidationSchema)], groupController.update);
exports.groupRouter.delete('/:id', [], groupController.remove);
//# sourceMappingURL=group.router.js.map