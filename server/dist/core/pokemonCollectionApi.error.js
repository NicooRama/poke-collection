"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PokemonCollectionApiError = void 0;
class PokemonCollectionApiError extends Error {
    status;
    friendlyMessage;
    constructor(status, message, friendlyMessage) {
        super(message);
        this.name = this.constructor.name;
        Error.captureStackTrace(this, this.constructor);
        this.status = status;
        this.friendlyMessage = friendlyMessage;
    }
}
exports.PokemonCollectionApiError = PokemonCollectionApiError;
//# sourceMappingURL=pokemonCollectionApi.error.js.map