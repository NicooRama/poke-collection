import {GroupModel} from "../group/group.model";
import {ProviderService} from "../provider/provider.service";
import {GroupService} from "../group/group.service";

const isInitialized = async (userId: string): Promise<boolean> => {
    return !!(await GroupModel.exists({userId}));
};

const initialize = async (userId: string, generationNumber: number) => {
        if(await isInitialized(userId)) {
        return;
    }

    const groups = generationNumber === 9 ? await GroupService.all() : await GroupService.findUntilGeneration(generationNumber);

    await GroupModel.insertMany(groups.map(((group, order) => ({...group, _id: undefined, userId, order}))));
    await ProviderService.addProvidersToUser(userId);
}

export const UserService = {
    initialize,
    isInitialized
}
