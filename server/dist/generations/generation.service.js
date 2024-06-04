"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GenerationService = void 0;
const generation_model_1 = require("./generation.model");
const all = async () => {
    return generation_model_1.GenerationModel.find();
};
const findByNumber = async (number) => {
    return await generation_model_1.GenerationModel.findOne({ number }).lean();
};
exports.GenerationService = {
    all,
    findByNumber
};
//# sourceMappingURL=generation.service.js.map