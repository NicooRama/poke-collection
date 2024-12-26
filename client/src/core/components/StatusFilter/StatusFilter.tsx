import React from 'react';
import {statusList} from "../../../groups/group.interface";
import {useSingleValueFilter} from "@consus/react-ui";
import {StatusTagList} from "./StatusTagList";


export interface StatusFilterProps {
    "data-testid"?: string;
}

export const StatusFilter = () => {
    const [status, changeFilter] = useSingleValueFilter(statusList, 'status', 'value');

    const handleChangeStatus = (status) => {
        changeFilter()(status);
    }

    return (<StatusTagList selected={status}
                           onChange={handleChangeStatus}
    />)
};
;
