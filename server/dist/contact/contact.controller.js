"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ContactController = void 0;
const node_core_1 = require("@consus/node-core");
const logger_1 = require("../core/logger");
const reasonLogging = (0, node_core_1.apiLogging)(logger_1.logger, 'Reason');
const reasons = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    reasonLogging.all.start(req);
    res.json([
        'Reclamo',
        'Sugerencia',
        'Informar un error',
        'Método de donación alternativo'
    ]);
    reasonLogging.all.finish(req);
});
exports.ContactController = {
    reasons,
};
//# sourceMappingURL=contact.controller.js.map