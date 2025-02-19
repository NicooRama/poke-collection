import {apiAxiosInstance} from "../../core/axios";

export const RoleService =  {
    find: async () => {
        const response = await apiAxiosInstance.get('/user/roles');
        return response.data;
    }
}
