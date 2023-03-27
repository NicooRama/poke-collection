import {useDebounce} from "@consus/react-ui-v2";
import { useEffect } from "react";
import { useHistory } from "react-router-dom";
import {useQueryParams} from "../../core/router.hooks";
import { queryParamsObjectToString } from "../../utils/router.utils";

export const useDebounceFilterName = (
    name: string, {
        timeout = 300,
        onBeforeDebounce = () => {}
    } = {}) => {
    const queryParams = useQueryParams();
    const history = useHistory();
    const [debounceName, setDebounceValue] = useDebounce<string>(name, timeout);

    useEffect(() => {
        onBeforeDebounce();
        const key = 'name'
        const updatedQueryParams = {...queryParams};
        if (updatedQueryParams[key] !== debounceName &&
            debounceName === name && debounceName) {
            updatedQueryParams[key] = `contains:${debounceName}`;
        } else {
            delete updatedQueryParams[key];
        }
        history.push({
            search: queryParamsObjectToString(updatedQueryParams)
        });
    }, [debounceName]);

    return [debounceName, setDebounceValue];
}
