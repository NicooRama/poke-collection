import {ProviderModel} from "./provider.model";
import {Provider} from "./provider.interface";

const findOfSystem = async () => {
    return await ProviderModel.find({ userId: { $exists:false } }).lean().exec();
}

const addProvidersToUser = async (userId: string) => {
    const providers: Provider[] = await findOfSystem();
    return await ProviderModel.insertMany(providers.map((provider) => ({...provider,
        userId,
        _id: undefined,
    })));
}

export const ProviderService = {
    findOfSystem,
    addProvidersToUser,
}
