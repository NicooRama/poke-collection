import {useMutation, useQuery, useQueryClient} from "react-query";
import {useQueryParams, useQueryParamValue} from "@consus/react-ui";
import { MonthEventService} from "./monthEvent.service";
import {deleteUndefinedProps, objectToQueryParam} from "@consus/js-utils";
import {ObjectUtils} from "@consus/js-utils";
import { MonthEvent } from "./monthEvent.interface";
import {AxiosResponse} from "axios";
import {useHistory} from "react-router-dom";
import { MonthEventMessages} from "./monthEvent.messages";
import {NotifierService} from "../../../shared/notifier.service";

const key = 'monthEvents';

export const useMonthEvent = (id: string): [MonthEvent, boolean] => {
    const {data, isLoading} = useQuery([key, id], () => {
        if (!id) return Promise.resolve(null)
        return MonthEventService.find(id)
    });
    return [data, isLoading]
}

export const useSaveMonthEvent = (): [(values: any) => Promise<AxiosResponse>, boolean] => {
    const queryClient = useQueryClient();
    const mutation = useMutation(MonthEventService.create, {
        onSuccess: async (_: any) => {
            queryClient.invalidateQueries({ queryKey: [key] });
            NotifierService.showSuccess(MonthEventMessages.SAVE_SUCCESS);
        },
        onError: async(error: any) => {
            const invalidBodyAttributes = error?.response?.data?.invalidBodyAttributes;
            if (invalidBodyAttributes?.length >= 0 && invalidBodyAttributes[0].reason === "is already in use") {
                NotifierService.showError(invalidBodyAttributes[0].name === 'name' && MonthEventMessages.NAME_ALREADY_IN_USE);
                return;
            }
            NotifierService.showError(MonthEventMessages.SAVE_ERROR);
        }
    })
    return [mutation.mutateAsync, mutation.isLoading];
}

export const useRemoveMonthEvent = (): [(id: string) => Promise<AxiosResponse>, boolean] => {
    const queryClient = useQueryClient()
    const mutation = useMutation(MonthEventService.delete, {
        //@ts-ignore
        onSuccess: async (res: any, id) => {
            await queryClient.invalidateQueries({
                predicate: query =>
                    query.queryKey[0] === key && query.queryKey[1]!== id,
            });
        },
        onError: async () => {
            NotifierService.showError(MonthEventMessages.REMOVE_ERROR);
        }
    });
    return [mutation.mutateAsync, mutation.isLoading]
}

export const useUpdateMonthEvent = (): [(values: any) => Promise<AxiosResponse>, boolean] => {
    const queryClient = useQueryClient();
    const history = useHistory();
    const mutation = useMutation(MonthEventService.update, {
        onSuccess: async (res: any) => {
            const monthEvent = res.data.data;
            queryClient.invalidateQueries({ queryKey: [key] });
            history.push(`/go/eventos-del-mes/${ monthEvent._id}`);
        },
        onError: async(error: any) => {
            const invalidBodyAttributes = error?.response?.data?.invalidBodyAttributes;
            if (invalidBodyAttributes?.length >= 0 && invalidBodyAttributes[0].reason === "is already in use") {
                NotifierService.showError(invalidBodyAttributes[0].name === 'name' && MonthEventMessages.NAME_ALREADY_IN_USE);
                return;
            }
            NotifierService.showError(MonthEventMessages.UPDATE_ERROR);
        }
    })
    return [mutation.mutateAsync, mutation.isLoading];
}

export const useMonthEvents = () => {
    const {name} = useQueryParams();
    const filters: any = deleteUndefinedProps({
        name: name || undefined,
    });

    const params: any = deleteUndefinedProps({
        filters: !ObjectUtils.isEmpty(filters) ? objectToQueryParam(filters) : undefined,
        sort: '-startDate',
    })

    const {data, isLoading} = useQuery([key, {filters}], () => MonthEventService.all(params));
    return [data || [], isLoading]
}

export const useCurrentMonthEvents = () => {
    const {data, isLoading} = useQuery([key, 'current'], () => MonthEventService.current());
    return [data || [], isLoading]
}

export const useNextMonthEvents = () => {
    const {data, isLoading} = useQuery([key, 'next'], () => MonthEventService.next());
    return [data || [], isLoading]
}

export const useSelectedMonthEvent = (id: string) => {
    const {data, isLoading} = useQuery([key, id], () => {
        if (!id) return Promise.resolve(null)
        return MonthEventService.find(id)
    });
    return [data, isLoading]
}
