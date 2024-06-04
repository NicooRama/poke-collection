"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.addCollectionIdToQuery = void 0;
const addCollectionIdToQuery = async (req, res, next) => {
    req.mongoParams.query.collectionId = req.params.id;
    next();
};
exports.addCollectionIdToQuery = addCollectionIdToQuery;
//# sourceMappingURL=collection.middlewares.js.map