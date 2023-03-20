import {Generation} from "./generation.interface";
import {GenerationModel} from "./generation.model";

const all = async (): Promise<Generation[]> => {
    return GenerationModel.find();
};

const findByNumber = async(number: number): Promise<Generation> => {
    return await GenerationModel.findOne({number}).lean();
}

export const GenerationService = {
    all,
    findByNumber
}
