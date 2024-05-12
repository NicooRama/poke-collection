import React from 'react';
import styled from 'styled-components';
import {useFiltersSelected} from "../../../groups/group.hooks";
import {Status, statusList} from "../../../groups/group.interface";
import {
    statusColorMap,
    statusStrongColorMap,
    statusStrongestColorMap,
    statusToDisplay
} from "../../../home/pokemon.utils";
import {TagList, ThemeColorIndex, useSingleValueFilter} from "@consus/react-ui";
import {getIn} from "formik";
import {queryParamsObjectToString} from "../../../utils/router.utils";
import {useQueryParams} from "../../router.hooks";
import {useHistory} from "react-router-dom";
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
