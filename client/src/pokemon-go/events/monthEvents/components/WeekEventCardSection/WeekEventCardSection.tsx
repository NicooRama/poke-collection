import React from 'react';
import { FlexContainer, Text, Card, mobileMediaQuery, Divider } from "@consus/react-ui";

import { PokemonEventList } from '../PokemonEventList/PokemonEventList';

import styled from 'styled-components';
import { EventPokemon } from '../../../eventChecklists/eventChecklist.interface';
import { Pokemon } from '../../../../../collections/collection.interface';

const SectionIcon = styled.img`
    height: 50px;
    width: 50px;
    object-fit: contain;
    align-self: center;
`
const StyledPokemonEventList = styled(PokemonEventList)`
    align-self: center;
`

export interface WeekEventCardSectionProps {
    "data-testid"?: string;
    eventPokemons: EventPokemon[];
    pokemons: Pokemon[];
    icon: string;
    title: string;
}

export const WeekEventCardSection = ({eventPokemons, pokemons, icon, title, ...props }: WeekEventCardSectionProps) => {
    return (<FlexContainer {...props}>
        <SectionIcon src={icon} alt={title} />
        <Divider orientation='vertical' />
        <StyledPokemonEventList
            eventPokemons={eventPokemons}
            pokemons={pokemons}
        />
    </FlexContainer>)
};
