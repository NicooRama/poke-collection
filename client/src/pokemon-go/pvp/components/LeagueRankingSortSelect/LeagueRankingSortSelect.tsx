import React from 'react';


import styled from 'styled-components';
import {leagues} from "../../pvpInfo.constants";
import {Select, Text, useSingleValueFilter} from '@consus/react-ui'
import {LeagueImage} from "../LeagueImage/LeagueImage";
import {useQueryParams} from "../../../../core/router.hooks";

const StyledText = styled(Text)`
    text-transform: capitalize;
`

export interface LeagueRankingSortSelectProps {
    "data-testid"?: string;
}

const ItemContainer = styled.div`
    display: flex;
    gap: ${({theme}: any) => theme.spacing.xxs}px;
    align-items: center;
`

const render = (item) => <ItemContainer>
    <Text size="sm">Ordenar por:</Text>
    <LeagueImage league={item.value}/>
    <StyledText size="sm">({item.label})</StyledText>
</ItemContainer>

export const LeagueRankingSortSelect = ({...props}:LeagueRankingSortSelectProps) => {
    const options = leagues.map((league) => ({value: league, label: league}));
    const [_, changeFilter] = useSingleValueFilter(leagues, 'sort', 'value');
    const {sort} = useQueryParams();

    const selected = options.find((option) => option.value === sort);

    const onChange = (value) => {
        changeFilter()(value)
    }


    return (<Select data-testid={"league-ranking-sort-select"}
                    items={options}
                    render={render}
                    onChange={onChange}
                    selected={selected}
                    placeholder={'Ordenar por...'}
        {...props} />)
};
