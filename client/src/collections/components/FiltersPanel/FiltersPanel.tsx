import React from 'react';
import {PokemonFilterName} from "../../../groups/components/PokemonFilterName";
import {StatusFilter} from "../../../core/components/StatusFilter/StatusFilter";
import {VariantSwitch} from "../VariantSwitch/VariantSwitch";
import {cssHorizontalScroll, mobileMediaQuery} from "@consus/react-ui";
import styled from "styled-components";
import {ObservationFilter} from "../ObservationFilter/ObservationFilter";
import {VariantFilter} from "../VariantFilter/VariantFilter";
import { GenderFilter } from '../GenderFilter/GenderFilter';

export const Content = styled.div`
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 12px;

    ${mobileMediaQuery} {
        grid-template-columns: 1fr;
        justify-content: stretch;
    }
`

export const Icon = styled.img`
    width: 30px;
    height: 30px;
    display: flex;
    align-self: center;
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

export const VariantFilters = styled.div`
    display: flex;
    gap: ${({theme}: any) => theme.spacing.xs}px;
    ${cssHorizontalScroll};
`

export const FiltersPanel = ({collection, className = ''}) => {
    return (<Container className={className}>
        <Content>
            <FiltersHeader>
                <VariantSwitch/>
                <PokemonFilterName/>
            </FiltersHeader>
            <StatusFilter/>
        </Content>
        <Content>
            <ObservationFilter/>
            <GenderFilter/>
        </Content>
        <VariantFilters>
            {
                collection.variants.map((variant) => {
                    return <VariantFilter variant={variant} key={variant.type} />
                })
            }
        </VariantFilters>
    </Container>)
};
