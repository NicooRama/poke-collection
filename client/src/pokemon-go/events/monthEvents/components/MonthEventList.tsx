import {MonthEvent} from "../monthEvent.interface";

interface Props {
    monthEvents: MonthEvent[];
    selectedMonthEvent: MonthEvent | null;
    onMonthEventClick: (monthEvent: MonthEvent) => void;
    onRemoveMonthEventClick?: (monthEvent: MonthEvent) => Promise<void>;
}

export const MonthEventList = ({
                            }: Props) => {
    return (<div></div>)
};
