import React from 'react';
import {PokemonFilterName} from "../../../groups/components/PokemonFilterName";
import {StatusFilter} from "../../../core/components/StatusFilter/StatusFilter";
import {VariantSwitch} from "../VariantSwitch/VariantSwitch";
import {mobileMediaQuery} from "@consus/react-ui";
import styled from "styled-components";

export const Container = styled.div`
  display: grid;
  grid-template-columns: auto 1fr auto;
  gap: 12px;

  ${mobileMediaQuery} {
    grid-template-columns: 1fr;
    justify-content: stretch;
  }
`

export const FiltersPanel = () => {
    return (<Container>
        <VariantSwitch/>
        <PokemonFilterName />
        <StatusFilter />
    </Container>)
};
