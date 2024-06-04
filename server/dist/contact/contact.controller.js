"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ContactController = void 0;
const node_core_1 = require("@consus/node-core");
const logger_1 = require("../core/logger");
const reasonLogging = (0, node_core_1.apiLogging)(logger_1.logger, 'Reason');
const reasons = async (req, res, next) => {
    reasonLogging.all.start(req);
    res.json([
        'Reclamo',
        'Sugerencia',
        'Informar un error',
        'Método de donación alternativo'
    ]);
    reasonLogging.all.finish(req);
};
exports.ContactController = {
    reasons,
};
//# sourceMappingURL=contact.controller.js.map