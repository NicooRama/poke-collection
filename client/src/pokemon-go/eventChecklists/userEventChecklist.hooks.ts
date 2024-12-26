import {EventChecklistService} from "./eventChecklist.service";
import {useMutation, useQuery, useQueryClient} from "react-query";
import {NotifierService} from "../../shared/notifier.service";
import {EventChecklistMessages} from "./eventChecklist.messages";
import {UserEventChecklistService} from "./userEventChecklist.service";

const key = 'userEventChecklists';

export const useUserEventChecklist = (eventChecklistKey: string) => {
    const {data, isLoading} = useQuery([key, eventChecklistKey], () => {
        if (!eventChecklistKey) return Promise.resolve(null)
        return UserEventChecklistService.find(eventChecklistKey)
    });
    return [data, isLoading]
}

export const useUpdateUserPokemonEventChecklist  = (eventChecklistKey: string) => {
    const queryClient = useQueryClient();
    const mutation = useMutation(UserEventChecklistService.update(eventChecklistKey), {
        onSuccess: async (res) => {
            // const eventChecklist = res.data.data;
            queryClient.invalidateQueries({ queryKey: [key] });
        },
        onError: async(error: any) => {
            console.error(error);
            NotifierService.showError(EventChecklistMessages.UPDATE_ERROR);
        }
    })
    return [mutation.mutateAsync, mutation.isLoading];
}
