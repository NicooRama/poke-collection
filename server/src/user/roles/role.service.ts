import {RoleModel} from "./role.model";

export const RoleService = {
    find: async (userId: string) => {
        const role = await RoleModel.findOne({userId}).lean().exec();
        return role || {
            userId,
            role: 'client'
        }
    }
}
