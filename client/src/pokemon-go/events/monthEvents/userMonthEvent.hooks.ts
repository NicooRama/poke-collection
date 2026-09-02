import {useQuery} from 'react-query';
import {userMonthEventService} from "./userMonthEvent.service";

const keys = 'userMonthEvents';

export const useUserMonthEvents = () => {
    return useQuery({
        queryKey: ['userMonthEvents'],
        queryFn: userMonthEventService.getAll
    });
};
