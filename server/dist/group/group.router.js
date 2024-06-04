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
const user_middleware_1 = require("../user/user.middleware");
exports.groupRouter = (0, express_1.Router)();
const groupController = (0, node_core_3.ApiController)(group_model_1.GroupModel, {
    created: group_messages_1.groupMessages.SAVE_SUCCESSFULLY,
    updated: group_messages_1.groupMessages.UPDATED_SUCCESSFULLY,
    removed: group_messages_1.groupMessages.REMOVED_SUCCESSFULLY,
    notFound: group_messages_1.groupMessages.NOT_FOUND,
}, (0, node_core_3.apiLogging)(logger_1.logger, 'Group'));
exports.groupRouter.use(user_middleware_1.validateToken);
exports.groupRouter.get('/summary', [], group_controller_1.summary);
exports.groupRouter.patch('/:id/:pokemonName', [(0, node_core_1.validateBody)(group_validation_1.pokemonValidationSchema), (0, node_core_1.validateOwnership)(group_model_1.GroupModel), user_middleware_1.addUserToBody], group_controller_1.updatePokemon);
exports.groupRouter.get('', [
    node_core_2.parseQueryParams,
    user_middleware_1.addUserIdToQuery
], groupController.all);
exports.groupRouter.get('/:id', [node_core_2.parseQueryParams, user_middleware_1.addUserIdToQuery], groupController.find);
exports.groupRouter.patch('/:id', [(0, node_core_1.validateBody)(group_validation_1.groupValidationSchema), (0, node_core_1.validateOwnership)(group_model_1.GroupModel), user_middleware_1.addUserToBody], groupController.update);
// groupRouter.delete('/:id', [], groupController.remove);
//# sourceMappingURL=group.router.js.map