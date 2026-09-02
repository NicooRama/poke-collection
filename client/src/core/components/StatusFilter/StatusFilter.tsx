import React from 'react';
import {useSingleValueFilter} from "@consus/react-ui";
import {objectStatusList, StatusTagList} from "./StatusTagList";

export interface StatusFilterProps {
    "data-testid"?: string;
}

export const StatusFilter = () => {
    const [status, changeFilter] = useSingleValueFilter(objectStatusList, 'status', 'value');

    const handleChangeStatus = (status) => {
        changeFilter()(status);
    }
    return (<StatusTagList selected={status?.value ?? ''}
                           onChange={handleChangeStatus}
    />)
};
;
