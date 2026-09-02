import {queryParamsObjectToString, useDebounce, useQueryParams} from "@consus/react-ui";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

//Generalizar con name
export const useDebounceFilterObservation = (
    observation: string, {
        timeout = 300,
        onBeforeDebounce = () => {}
    } = {}) => {
    const queryParams = useQueryParams();
    const navigate = useNavigate();
    const [debounceValue, setDebounceValue] = useDebounce<string>(observation, timeout);

    useEffect(() => {
        onBeforeDebounce();
        const key = 'observations'
        const updatedQueryParams = {...queryParams};
        if (updatedQueryParams[key] !== debounceValue &&
            debounceValue === observation && debounceValue) {
            updatedQueryParams[key] = `contains:${debounceValue}`;
        } else {
            delete updatedQueryParams[key];
        }
        navigate({
            search: queryParamsObjectToString(updatedQueryParams)
        }, {replace: true});
    }, [debounceValue]);

    return [debounceValue, setDebounceValue];
}
