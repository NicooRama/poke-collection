import React from 'react';
import { faMapMarkerAlt } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import styled from 'styled-components';
import { WithTooltip } from '../../../lib/@consus/react-ui/WithTooltip/WithTooltip';
import { EvolutionCondition } from '../../../collections/collection.interface';
import { FlexContainer } from '@consus/react-ui';
import { Text } from '@consus/react-ui';

const Container = styled.div`
`

export interface LocationConditionProps {
    evolutionCondition: EvolutionCondition;
    "data-testid"?: string;
}

const StyledText = styled(Text)`
    align-self: center;
`

export const LocationCondition = ({ evolutionCondition, ...props }: LocationConditionProps) => {
    const tooltipId = `${evolutionCondition.pokemonId}-location-condition`;
    return (<FlexContainer align={'center'} gap='xxs' data-testid={"know-move"}
        direction={'column'}
        {...props}>
        <FlexContainer align={'center'} gap='xxs'>
            <WithTooltip tooltipId={tooltipId} content={"Location"}>
                <FontAwesomeIcon size='xs' icon={faMapMarkerAlt} />
            </WithTooltip>
            <StyledText size='xxs' color='fade'>Estando en</StyledText>
        </FlexContainer>
        <StyledText size='xxs'>{evolutionCondition.location.displayName}</StyledText>
    </FlexContainer>)
};
