"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.userRouter = void 0;
const express_1 = require("express");
const user_middleware_1 = require("./user.middleware");
const user_controller_1 = require("./user.controller");
const node_core_1 = require("@consus/node-core");
const user_validation_1 = require("./user.validation");
exports.userRouter = (0, express_1.Router)();
exports.userRouter.use(user_middleware_1.validateToken);
exports.userRouter.get('/instantiate', [], user_controller_1.UserController.isInstantiate);
exports.userRouter.post('/generations', [(0, node_core_1.validateBody)(user_validation_1.instantiateValidationSchema)], user_controller_1.UserController.instantiate);
//# sourceMappingURL=user.router.js.map