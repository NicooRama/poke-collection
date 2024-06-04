"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.providerRouter = void 0;
const express_1 = require("express");
const node_core_1 = require("@consus/node-core");
const node_core_2 = require("@consus/node-core");
const node_core_3 = require("@consus/node-core");
const provider_model_1 = require("./provider.model");
const provider_validation_1 = require("./provider.validation");
const provider_messages_1 = require("./provider.messages");
const logger_1 = require("../core/logger");
const user_middleware_1 = require("../user/user.middleware");
exports.providerRouter = (0, express_1.Router)();
const providerController = (0, node_core_3.ApiController)(provider_model_1.ProviderModel, {
    created: provider_messages_1.providerMessages.SAVE_SUCCESSFULLY,
    updated: provider_messages_1.providerMessages.UPDATED_SUCCESSFULLY,
    removed: provider_messages_1.providerMessages.REMOVED_SUCCESSFULLY,
    notFound: provider_messages_1.providerMessages.NOT_FOUND,
}, (0, node_core_3.apiLogging)(logger_1.logger, 'Provider'));
exports.providerRouter.use(user_middleware_1.validateToken);
exports.providerRouter.post('', [(0, node_core_1.validateBody)(provider_validation_1.providerValidationSchema), user_middleware_1.addUserToBody], providerController.create);
exports.providerRouter.get('', [node_core_2.parseQueryParams, user_middleware_1.addUserIdToQuery], providerController.all);
exports.providerRouter.get('/:id', [node_core_2.parseQueryParams, user_middleware_1.addUserIdToQuery], providerController.find);
exports.providerRouter.patch('/:id', [(0, node_core_1.validateBody)(provider_validation_1.providerValidationSchema), (0, node_core_1.validateOwnership)(provider_model_1.ProviderModel), user_middleware_1.addUserToBody], providerController.update);
exports.providerRouter.delete('/:id', [(0, node_core_1.validateOwnership)(provider_model_1.ProviderModel)], providerController.remove);
//# sourceMappingURL=provider.router.js.map