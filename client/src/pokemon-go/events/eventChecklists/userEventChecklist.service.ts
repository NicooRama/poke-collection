import {apiAxiosInstance} from "../../../core/axios";
import {UserEventPokemon} from "./userEventChecklist.interface";

const baseUrl = '/go/user/event-checklist'

export const UserEventChecklistService = {
    find: async(eventChecklistKey: string) => {
        const response = await apiAxiosInstance.get(`${baseUrl}/${eventChecklistKey}`);
        return response.data;
    },
    update: (eventChecklistKey: string) => (userEventPokemon: UserEventPokemon) => {
        return apiAxiosInstance.patch(`${baseUrl}/${eventChecklistKey}`, userEventPokemon)
    },
}
