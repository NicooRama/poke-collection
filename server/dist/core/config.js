"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.config = void 0;
const dotenv_1 = require("dotenv");
(0, dotenv_1.config)();
exports.config = {
    port: process.env.PORT,
    mongoUri: process.env.MONGO_URI,
    apiKey: process.env.API_KEY,
};
//# sourceMappingURL=config.js.map