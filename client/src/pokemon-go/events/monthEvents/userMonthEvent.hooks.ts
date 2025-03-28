import {useMutation, useQuery, useQueryClient} from "react-query";
import {userMonthEventService} from "./userMonthEvent.service";
import {UserMonthEvent} from "./userMonthEvent.interface";

export const useUserMonthEvents = () => {
    return useQuery({
        queryKey: ['userMonthEvents'],
        queryFn: userMonthEventService.getAll
    });
};

export const useUserMonthEvent = (id: string) => {
    return useQuery({
        queryKey: ['userMonthEvent', id],
        queryFn: () => userMonthEventService.getById(id)
    });
};

export const useCreateUserMonthEvent = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (data: Omit<UserMonthEvent, '_id'>) => userMonthEventService.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries({queryKey: ['userMonthEvents']});
        }
    });
};

export const useUpdateUserMonthEvent = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({id, data}: {id: string; data: Partial<UserMonthEvent>}) =>
            userMonthEventService.update(id, data),
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({queryKey: ['userMonthEvents']});
            queryClient.invalidateQueries({queryKey: ['userMonthEvent', variables.id]});
        }
    });
};

export const useDeleteUserMonthEvent = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id: string) => userMonthEventService.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries({queryKey: ['userMonthEvents']});
        }
    });
}; 