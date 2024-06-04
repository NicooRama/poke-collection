"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.apiKeyValidator = void 0;
const node_core_1 = require("@consus/node-core");
const config_1 = require("./config");
exports.apiKeyValidator = (0, node_core_1.apiKeyValidator)(config_1.config.apiKey);
//# sourceMappingURL=apikey.middleware.js.map