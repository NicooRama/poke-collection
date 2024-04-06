import React from 'react';
import {PokemonFilterName} from "../../../groups/components/PokemonFilterName";
import {StatusFilter} from "../../../core/components/StatusFilter/StatusFilter";
import {VariantSwitch} from "../VariantSwitch/VariantSwitch";
import {mobileMediaQuery} from "@consus/react-ui";
import styled from "styled-components";
import {ObservationFilter} from "../ObservationFilter/ObservationFilter";

export const Content = styled.div`
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 12px;

    ${mobileMediaQuery} {
        grid-template-columns: 1fr;
        justify-content: stretch;
    }
`

export const FiltersHeader = styled.div`
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 12px;
`

export const Container = styled.div`
    display: grid;
    grid-template-columns: 1fr;
    gap: 12px;
    background-color: ${({theme}) => theme.colors.body}
`

export const FiltersPanel = ({className = ''}) => {
    return (<Container className={className}>
        <Content>
            <FiltersHeader>
                <VariantSwitch/>
                <PokemonFilterName/>
            </FiltersHeader>
            <StatusFilter/>
        </Content>
        <ObservationFilter/>
    </Container>)
};
