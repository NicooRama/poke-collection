import {useMutation, useQuery, useQueryClient} from "react-query";
import {userMonthEventService} from "./userMonthEvent.service";
import {UserMonthEvent} from "./userMonthEvent.interface";

const keys = 'userMonthEvents';

export const useUserMonthEvents = () => {
    return useQuery({
        queryKey: ['userMonthEvents'],
        queryFn: userMonthEventService.getAll
    });
};
