import React from 'react';

import styled from 'styled-components';
import {
    statusColorMap,
    statusStrongColorMap,
    statusStrongestColorMap,
    statusToDisplay
} from "../../../home/pokemon.utils";
import {Status, statusList} from "../../../groups/group.interface";
import {TagList, ThemeColorIndex} from "@consus/react-ui";
import {getIn} from "formik";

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
    
  &.xs {
      button {
          padding: ${({theme}: any) => theme.spacing.xxs}px ${({theme}: any) => theme.spacing.xs}px;
          font-size: 10px;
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

  .perfect-tag {
    flex-grow: 1;
    background-color: ${({theme}: any) => getIn(theme.colors, statusColorMap.get('perfect') as ThemeColorIndex)};
    border: ${({theme}: any) => `1px solid ${getIn(theme.colors, statusStrongestColorMap.get('perfect') as ThemeColorIndex)}`};

    &:hover, &.active {
      background-color: ${({theme}: any) => getIn(theme.colors, statusStrongColorMap.get('perfect') as ThemeColorIndex)};
    }

    &:focus {
      box-shadow: 0 0 0 0.15rem ${({theme}: any) => getIn(theme.colors, statusColorMap.get('perfect') as ThemeColorIndex)};
    }
  }
`

const objectStatusList = statusList.map((status: any) => ({value: status, label: statusToDisplay(status)}));

export interface StatusTagListProps {
    selected: Status | string;
    onChange: (status: any) => void;
    size?: string;
    "data-testid"?: string;
}

export const StatusTagList = ({selected, size='sm', onChange, ...props}:StatusTagListProps) => {
    return (<StyledTagList className={`status-tag-list ${size}`}
                           items={objectStatusList}
                           selected={selected}
                           render={'label'}
                           color={'gray.dark'}
                           onChange={onChange}
                           conditionalClassName={(item: any) => `${item.value}-tag`}
        {...props}
    />);
};
