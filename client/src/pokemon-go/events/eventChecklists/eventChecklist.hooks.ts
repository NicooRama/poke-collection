import {useMutation, useQuery, useQueryClient} from "react-query";
import {useQueryParams, useQueryParamValue} from "@consus/react-ui";
import { EventChecklistService} from "./eventChecklist.service";
import {deleteUndefinedProps, objectToQueryParam} from "@consus/js-utils";
import {ObjectUtils} from "@consus/js-utils";
import { EventChecklist } from "./eventChecklist.interface";
import {AxiosResponse} from "axios";
import {useHistory} from "react-router-dom";
import { EventChecklistMessages} from "./eventChecklist.messages";
import {NotifierService} from "../../../shared/notifier.service";

const key = 'eventChecklists';

export const useEventChecklist = (id: string): [EventChecklist, boolean] => {
    const {data, isLoading} = useQuery([key, id], () => {
        if (!id) return Promise.resolve(null)
        return EventChecklistService.find(id)
    });
    return [data, isLoading]
}

export const useSaveEventChecklist = (): [(values: any) => Promise<AxiosResponse>, boolean] => {
    const queryClient = useQueryClient();
    const history = useHistory();
    const mutation = useMutation(EventChecklistService.create, {
        onSuccess: async (res) => {
            const eventChecklist = res.data.data;
            queryClient.invalidateQueries({ queryKey: [key] });
            history.push(`/go/event-checklist/${eventChecklist._id}`);
        },
        onError: async(error: any) => {
            const invalidBodyAttributes = error?.response?.data?.invalidBodyAttributes;
            if (invalidBodyAttributes?.length >= 0 && invalidBodyAttributes[0].reason === "is already in use") {
                NotifierService.showError(invalidBodyAttributes[0].name === 'name' && EventChecklistMessages.NAME_ALREADY_IN_USE);
                return;
            }
            NotifierService.showError(EventChecklistMessages.SAVE_ERROR);
        }
    })
    return [mutation.mutateAsync, mutation.isLoading];
}

export const useRemoveEventChecklist = (): [(id: string) => Promise<AxiosResponse>, boolean] => {
    const queryClient = useQueryClient()
    const mutation = useMutation(EventChecklistService.delete, {
        //@ts-ignore
        onSuccess: async (res, id) => {
            await queryClient.invalidateQueries({
                predicate: query =>
                    query.queryKey[0] === key && query.queryKey[1]!== id,
            });
        },
        onError: async () => {
            NotifierService.showError(EventChecklistMessages.REMOVE_ERROR);
        }
    });
    return [mutation.mutateAsync, mutation.isLoading]
}

export const useUpdateEventChecklist = (): [(values: any) => Promise<AxiosResponse>, boolean] => {
    const queryClient = useQueryClient();
    const history = useHistory();
    const mutation = useMutation(EventChecklistService.update, {
        onSuccess: async (res) => {
            const eventChecklist = res.data.data;
            queryClient.invalidateQueries({ queryKey: [key] });
            history.push(`/go/event-checklist/${ eventChecklist._id}`);
        },
        onError: async(error: any) => {
            const invalidBodyAttributes = error?.response?.data?.invalidBodyAttributes;
            if (invalidBodyAttributes?.length >= 0 && invalidBodyAttributes[0].reason === "is already in use") {
                NotifierService.showError(invalidBodyAttributes[0].name === 'name' && EventChecklistMessages.NAME_ALREADY_IN_USE);
                return;
            }
            NotifierService.showError(EventChecklistMessages.UPDATE_ERROR);
        }
    })
    return [mutation.mutateAsync, mutation.isLoading];
}

export const useEventChecklists = () => {
    const {name} = useQueryParams();
    const filters: any = deleteUndefinedProps({
        name: name || undefined,
    });

    const params: any = deleteUndefinedProps({
        filters: !ObjectUtils.isEmpty(filters) ? objectToQueryParam(filters) : undefined,
        sort: 'name',
    })

    const {data, isLoading} = useQuery([key, {filters}], () => EventChecklistService.all(params));
    return [data || [], isLoading]
}
