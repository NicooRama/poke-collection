import React from 'react';


import styled from 'styled-components';
import {PokemonFilterName} from "../../../../groups/components/PokemonFilterName";
import {LeagueRankingSortSelect} from "../LeagueRankingSortSelect/LeagueRankingSortSelect";

const Container = styled.div`
    display: grid;
    grid-template-columns: 1fr auto;
    gap: ${({theme}: any) => theme.spacing.md}px;
`

export interface PvpFilterPanelProps {
    "data-testid"?: string;
}

export const PvpFilterPanel = ({...props}:PvpFilterPanelProps) => {
    return (<Container data-testid={"pvp-filter-panel"}
        {...props}>
        <PokemonFilterName/>
        <LeagueRankingSortSelect />
    </Container>)
};
