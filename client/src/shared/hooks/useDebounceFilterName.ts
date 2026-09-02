import {queryParamsObjectToString, useDebounce, useQueryParams} from "@consus/react-ui";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

export const useDebounceFilterName = (
    name: string, {
        timeout = 300,
        onBeforeDebounce = () => {}
    } = {}) => {
    const queryParams = useQueryParams();
    const navigate = useNavigate();
    const [debounceName, setDebounceValue] = useDebounce<string>(name, timeout);

    useEffect(() => {
        onBeforeDebounce();
        const key = 'name'
        const updatedQueryParams = {...queryParams};
        if (updatedQueryParams[key] !== debounceName &&
            debounceName === name && debounceName) {
            updatedQueryParams[key] = debounceName.split(',').map(n => n.trim()).filter(Boolean).join('|');
        } else {
            delete updatedQueryParams[key];
        }
        navigate({
            search: queryParamsObjectToString(updatedQueryParams)
        }, {replace: true});
    }, [debounceName]);

    return [debounceName, setDebounceValue];
}
