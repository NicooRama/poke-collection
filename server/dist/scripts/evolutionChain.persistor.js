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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongo_1 = require("../core/mongo");
const evolutionChain_service_1 = require("../evolutionChain/evolutionChain.service");
const axios_1 = __importDefault(require("axios"));
const main = () => __awaiter(void 0, void 0, void 0, function* () {
    yield (0, mongo_1.connectToMongo)();
    const ids = [...(Array(538)).keys()];
    ids.shift();
    console.log("Looking for chains data");
    for (let i = 0; i < ids.length; i++) {
        const id = ids[i];
        console.log(`Looking for chain [${id}]`);
        let response;
        try {
            response = yield axios_1.default.get(`https://pokeapi.co/api/v2/evolution-chain/${id}`);
        }
        catch (e) {
            console.log(`Error found looking for chain ${[id]}`);
            continue;
        }
        const chain = response.data;
        console.log(`Persisting chain [${chain.id}]`);
        try {
            yield evolutionChain_service_1.EvolutionChainService.save(chain);
        }
        catch (e) {
            console.log(`Error found persisting chain ${[chain.id]}`);
            continue;
        }
        console.log(`Chain ${[chain.id]} persisted successfully`);
    }
});
main();
//# sourceMappingURL=evolutionChain.persistor.js.map