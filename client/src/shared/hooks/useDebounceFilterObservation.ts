import {queryParamsObjectToString, useDebounce, useQueryParams} from "@consus/react-ui";
import { useEffect } from "react";
import { useHistory } from "react-router-dom";

//Generalizar con name
export const useDebounceFilterObservation = (
    observation: string, {
        timeout = 300,
        onBeforeDebounce = () => {}
    } = {}) => {
    const queryParams = useQueryParams();
    const history = useHistory();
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
        history.replace({
            search: queryParamsObjectToString(updatedQueryParams)
        });
    }, [debounceValue]);

    return [debounceValue, setDebounceValue];
}
