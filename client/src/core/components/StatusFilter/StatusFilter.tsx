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

const StyledTagList = styled(TagList)`
  flex-shrink: 0;

  &.status-tag-list {
    button {
      color: ${({theme}: any) => theme.colors.text};

      &:hover, &.active {
        color: white;
      }
    }
  }

  button.tag.owned-tag {
    flex-grow: 1;
    background-color: ${({theme}: any) => getIn(theme.colors, statusColorMap.get('owned') as ThemeColorIndex)};
    border: ${({theme}: any) => `1px solid ${getIn(theme.colors, statusStrongestColorMap.get('owned') as ThemeColorIndex)}`};

    &:hover, &.active {
      background-color: ${({theme}: any) => getIn(theme.colors, statusStrongColorMap.get('owned') as ThemeColorIndex)};
    }

    &:focus {
      box-shadow: 0 0 0 0.15rem ${({theme}: any) => getIn(theme.colors, statusColorMap.get('owned') as ThemeColorIndex)};,
    }
  }

  .shipped-tag {
    flex-grow: 1;
    background-color: ${({theme}: any) => getIn(theme.colors, statusColorMap.get('shipped') as ThemeColorIndex)};
    border: ${({theme}: any) => `1px solid ${getIn(theme.colors, statusStrongestColorMap.get('shipped') as ThemeColorIndex)}`};

    &:hover, &.active {
      background-color: ${({theme}: any) => getIn(theme.colors, statusStrongColorMap.get('shipped') as ThemeColorIndex)};
    }

    &:focus {
      box-shadow: 0 0 0 0.15rem ${({theme}: any) => getIn(theme.colors, statusColorMap.get('shipped') as ThemeColorIndex)};,
    }
  }

  .pending-tag {
    flex-grow: 1;
    background-color: ${({theme}: any) => getIn(theme.colors, statusColorMap.get('pending') as ThemeColorIndex)};
    border: ${({theme}: any) => `1px solid ${getIn(theme.colors, statusStrongestColorMap.get('pending') as ThemeColorIndex)}`};

    &:hover, &.active {
      background-color: ${({theme}: any) => getIn(theme.colors, statusStrongColorMap.get('pending') as ThemeColorIndex)};
    }

    &:focus {
      box-shadow: 0 0 0 0.15rem ${({theme}: any) => getIn(theme.colors, statusColorMap.get('pending') as ThemeColorIndex)};,
    }
  }
`

const objectStatusList = statusList.map((status: any) => ({value: status, label: statusToDisplay(status)}));

export interface StatusFilterProps {
    "data-testid"?: string;
}

export const StatusFilter = () => {
    const [status, changeFilter] = useSingleValueFilter(statusList, 'status', 'value');

    const handleChangeStatus = (status) => {
        changeFilter()(status);
    }

    return (<StyledTagList className={'status-tag-list'}
                           items={objectStatusList}
                           selected={status}
                           render={'label'}
                           color={'gray.dark'}
                           onChange={handleChangeStatus}
                           conditionalClassName={(item: any) => `${item.value}-tag`}
    />)
};
;
