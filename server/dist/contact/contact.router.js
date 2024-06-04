"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.contactRouter = void 0;
const express_1 = require("express");
const node_core_1 = require("@consus/node-core");
const node_core_2 = require("@consus/node-core");
const contact_model_1 = require("./contact.model");
const contact_validation_1 = require("./contact.validation");
const contact_messages_1 = require("./contact.messages");
const contact_controller_1 = require("./contact.controller");
const logger_1 = require("../core/logger");
exports.contactRouter = (0, express_1.Router)();
const contactController = (0, node_core_2.ApiController)(contact_model_1.ContactModel, {
    created: contact_messages_1.contactMessages.SAVE_SUCCESSFULLY,
    updated: '',
    removed: '',
    notFound: '',
}, (0, node_core_1.apiLogging)(logger_1.logger, 'Contact'));
exports.contactRouter.post('', [(0, node_core_1.validateBody)((0, contact_validation_1.contactValidationSchema)(true))], contactController.create);
exports.contactRouter.get('/reasons', [], contact_controller_1.ContactController.reasons);
//# sourceMappingURL=contact.router.js.map