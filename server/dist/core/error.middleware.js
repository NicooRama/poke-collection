"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createPokemonCollectionApiErrorHandler = void 0;
const node_core_1 = require("@consus/node-core");
const http2_1 = require("http2");
const createPokemonCollectionApiErrorHandler = (logger) => {
    return (error, req, res, next) => {
        const apiError = new node_core_1.ApiError(http2_1.constants.HTTP_STATUS_INTERNAL_SERVER_ERROR, 'Internal error', 'Unexpected error');
        logger.error('Unexpected error', { req, error });
        return res.status(apiError.status).json(Object.assign(Object.assign({}, apiError), { name: undefined }));
    };
};
exports.createPokemonCollectionApiErrorHandler = createPokemonCollectionApiErrorHandler;
//# sourceMappingURL=error.middleware.js.map