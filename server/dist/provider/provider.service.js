"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProviderService = void 0;
const provider_model_1 = require("./provider.model");
const findOfSystem = async () => {
    return await provider_model_1.ProviderModel.find({ userId: { $exists: false } }).lean().exec();
};
const addProvidersToUser = async (userId) => {
    const providers = await findOfSystem();
    return await provider_model_1.ProviderModel.insertMany(providers.map((provider) => ({ ...provider,
        userId,
        _id: undefined,
    })));
};
exports.ProviderService = {
    findOfSystem,
    addProvidersToUser,
};
//# sourceMappingURL=provider.service.js.map