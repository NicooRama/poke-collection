import React from 'react';

import styled from 'styled-components';
import {Pokemon} from "../../../../collections/collection.interface";
import {Card, Text, FlexContainer, InteractiveRemoveButton} from "@consus/react-ui";
import {FormInput} from '@consus/react-forms';
import {formatName, getPokemonImage} from "../../../../pokes/pokemon.utils";
import {PokemonImage} from "../../../../pokes/components/PokemonImage/PokemonImage";
import {EventPokemon} from "../../eventChecklist.interface";


const StyledCard = styled(Card)`
    position: relative;
`

const StyledFormInput = styled(FormInput)`
    width: 100%;
`

export interface EventPokemonFormCardProps {
    eventPokemon: EventPokemon;
    onRemove: () => void;
    name: string;
    "data-testid"?: string;
}

export const EventPokemonFormCard = ({eventPokemon, name, onRemove, ...props}: EventPokemonFormCardProps) => {
    return (<StyledCard data-testid={"event-pokemon-form-card"}
                        {...props}>
        <InteractiveRemoveButton onClick={onRemove} onCorner={true}/>
        <FlexContainer direction={'column'} justify={'center'} align={'center'}>
            <PokemonImage src={getPokemonImage(eventPokemon.pokemon!)}
                          alt={eventPokemon.pokemon!.name}
                          size={'small'}/>
            <Text size={'xs'}>{formatName(eventPokemon.pokemon!.name)}</Text>
            <StyledFormInput name={`${name}.description`} placeholder={'Description'}/>
        </FlexContainer>
    </StyledCard>)
};
