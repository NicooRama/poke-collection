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
exports.UserController = void 0;
const node_core_1 = require("@consus/node-core");
const user_service_1 = require("./user.service");
const logger_1 = require("../core/logger");
const instantiate = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.info('Trying to instantiate user collection', {
        req,
        result: node_core_1.Result.IN_PROGRESS,
    });
    try {
        yield user_service_1.UserService.initialize(req.user._id, req.body.generation);
    }
    catch (error) {
        logger_1.logger.error('Error found on instantiate user collection', {
            req,
            error
        });
        return next(error);
    }
    ;
    res.status(200).send();
    logger_1.logger.info('User collection found successfully', {
        req,
        result: node_core_1.Result.SUCCESS,
    });
});
const isInstantiate = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.info('Verifying if user collection is instantiate', {
        req,
        result: node_core_1.Result.IN_PROGRESS,
    });
    try {
        const response = yield user_service_1.UserService.isInitialized(req.user._id);
        res.send(response);
    }
    catch (error) {
        logger_1.logger.error('Error found on verifying if user collection is instantiate', {
            req,
            error
        });
        return next(error);
    }
    ;
    logger_1.logger.info('User collection verified successfully', {
        req,
        result: node_core_1.Result.SUCCESS,
    });
});
exports.UserController = {
    instantiate,
    isInstantiate,
};
//# sourceMappingURL=user.controller.js.map