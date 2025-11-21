import React from 'react';


import styled from 'styled-components';
import { PokemonEntry } from '../../pokedex.interface';
import { PokemonCardContainer } from '../../../pokes/components/PokemonCard/PokemonCardContainer';
import { FlexContainer } from '@consus/react-ui';
import { Text } from '@consus/react-ui';
import { formatName, getPokemonImage } from '../../../pokes/pokemon.utils';
import { PokemonId } from '../../../pokes/components/PokemonCard/PokemonIdText';
import { PokemonImage } from '../../../pokes/components/PokemonImage/PokemonImage';
import { EvolutionCondition } from '../../../collections/collection.interface';
import { faArrowUp } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { LevelUpTrigger } from '../LevelUpTrigger/LevelUpTrigger';
import { TradeTrigger } from '../TradeTrigger/TradeTrigger';
import { UseItemTrigger } from '../UseItemTrigger/UseItemTrigger';
import { ItemHeld } from '../ItemHeld/ItemHeld';
import { KnowMove } from '../KnowMove/KnowMove';
import { Happiness } from '../Happiness/Happiness';
import { TimeOfDayCondition } from '../TimeOfDayCondition/TimeOfDayCondition';
import { TurnUpsideDownCondition } from '../TurnUpsideDownCondition/TurnUpsideDownCondition';
import { LocationCondition } from '../LocationCondition/LocationCondition';
import { SpinTrigger } from '../SpinTrigger/SpinTrigger';
import { EvolutionDetails } from '../EvolutionDetails/EvolutionDetails';


const StyledPokemonCardContainer = styled(PokemonCardContainer)`
    position: relative;
    background-color: white;
    display: flex;   
    gap: ${({ theme }: any) => theme.spacing.xs}px;
    width: -webkit-fill-available;
    width: -moz-available;
    justify-content: center;

    &:hover {
        background-color: white;
        opacity: 1;
        cursor: default;
    }
`

const PokemonHeader = styled.div`
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: ${({ theme }: any) => theme.spacing.xs}px;
`

const PokemonName = styled(Text).attrs({ size: 'sm' })`
    text-align: center;
`

export const PokemonEntryNumber = styled(Text).attrs({ size: 'xs', weight: 'semiBold' })`
    position: absolute;
    top: 4px;
    left: 4px;
    color: ${({ theme }: any) => theme.colors.gray.darkest};
`


export interface PokedexEntryCardProps {
    pokemon: PokemonEntry;
    evolutionCondition: EvolutionCondition;
    variant?: 'normal' | 'shiny';
    "data-testid"?: string;
}

export const PokedexEntryCard = ({ pokemon, variant = 'normal', evolutionCondition, ...props }: PokedexEntryCardProps) => {
    return (<StyledPokemonCardContainer data-testid={"pokedex-entry-card"}
        position={'unique'}
        color={'gray.white'}
        withMarginsFix={true}
        {...props}>
        <PokemonHeader>
            <PokemonEntryNumber>{pokemon.entryNumber}</PokemonEntryNumber>
            <PokemonImage src={getPokemonImage(pokemon, variant)}
                alt={pokemon.name} />
            <PokemonId>{pokemon.specieId || pokemon.id}</PokemonId>
            <PokemonName>{formatName(pokemon.name)}</PokemonName>
            <EvolutionDetails evolutionCondition={evolutionCondition} />
        </PokemonHeader>
    </StyledPokemonCardContainer>)
};
