import React from 'react';

import styled from 'styled-components';
import {Card, Text, FlexContainer, InteractiveRemoveButton} from "@consus/react-ui";
import {FormInput, FormCheckbox} from '@consus/react-forms';
import {formatName, getPokemonImage} from "../../../../pokes/pokemon.utils";
import {PokemonImage} from "../../../../pokes/components/PokemonImage/PokemonImage";
import {EventPokemon} from "../../eventChecklists/eventChecklist.interface";


const StyledCard = styled(Card)`
    position: relative;
`

const StyledFormCheckbox = styled(FormCheckbox)`
    align-self: flex-start;
`

const StyledFormInput = styled(FormInput)`
    width: 100%;
`

export interface EventPokemonFormCardProps {
    eventPokemon: EventPokemon;
    onRemove: () => void;
    name: string;
    "data-testid"?: string;
    children?: React.ReactNode;
}

export const EventPokemonFormCard = ({eventPokemon, name, onRemove, children, ...props}: EventPokemonFormCardProps) => {
    const baseName = name.endsWith('.') ? name.slice(0, -1) : name;
    const getName = (key: string) => `${baseName}.${key}`;

    return (<StyledCard data-testid={"event-pokemon-form-card"}
                        {...props}>
        <InteractiveRemoveButton onClick={onRemove} onCorner={true}/>
        <FlexContainer direction={'column'} justify={'center'} align={'center'}>
            <PokemonImage src={getPokemonImage(eventPokemon.pokemon!)}
                          alt={eventPokemon.pokemon?.name || ''}
                          size={'small'}/>
            <Text size={'xs'}>{formatName(eventPokemon.pokemon?.name || '')}</Text>
            <StyledFormInput name={getName('description')} placeholder={'Description'}/>
            {children}
            <StyledFormCheckbox name={getName('shinyAvailable')} label={'Shiny disponible'}/>
            <StyledFormCheckbox name={getName('shinyBoost')} label={'Shiny boost'}/>
        </FlexContainer>
    </StyledCard>)
};
