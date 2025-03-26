import { useEffect } from "react";
import moment from "moment";
import { useFormikContext } from "formik";
import { MonthEvent } from "../monthEvent.interface";

export const useThreeHoursEvent = () => {
    const { values, setFieldValue } = useFormikContext<MonthEvent>();   
    
    useEffect(() => {
        setFieldValue('startDate', moment().hour(14).minute(0).second(0).toDate());
    }, []);
    
    useEffect(() => {
        if (values.startDate) {
            setFieldValue('endDate', moment(values.startDate).add(3, 'hours').toDate());
        }
    }, [values.startDate]);
}

