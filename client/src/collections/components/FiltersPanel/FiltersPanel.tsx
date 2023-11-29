import React from 'react';
import styled from 'styled-components';
import {
    statusColorMap,
    statusStrongColorMap,
    statusStrongestColorMap,
    statusToDisplay
} from "../../../home/pokemon.utils";
import {useFiltersSelected} from "../../../groups/group.hooks";
import {useQueryParams} from "../../../core/router.hooks";
import {queryParamsObjectToString} from "../../../utils/router.utils";
import {Status, statusList} from "../../../groups/group.interface";
import {SearchContainer, VariantsContainer} from "../../../home/components/homePaye.layout";
import {PokemonFilterName} from "../../../groups/components/PokemonFilterName";
import {TagList, ThemeColorIndex} from "@consus/react-ui";
import { getIn } from 'formik';
import { useHistory } from 'react-router-dom';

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

export const FiltersPanel = () => {
    const {
        status,
    } = useFiltersSelected();

    const history = useHistory();
    const queryParams = useQueryParams();

    const changeFilter = (value: any, field: string) =>  {
        const updatedQueryParams = {...queryParams};
        if(value) {
            updatedQueryParams[field] = value;
        } else {
            delete updatedQueryParams[field];
        }
        history.push({
            search: queryParamsObjectToString(updatedQueryParams)
        });
    }

    const changeCheckboxFilter = (field: string) => {
        return (value: boolean) => {
            changeFilter(value, field);
        }
    }

    const changeStatusFilter = (value?: Status) => {
        changeFilter(value, 'status');
    }

    return (<SearchContainer>
        <PokemonFilterName />
        <StyledTagList className={'status-tag-list'}
                       items={statusList}
                       selected={status}
                       render={statusToDisplay}
                       color={'gray.dark'}
                       onChange={changeStatusFilter}
                       conditionalClassName={(item: any) => `${item}-tag`}
        />
    </SearchContainer>)
};
