import React from 'react';


import styled from 'styled-components';
import { EvolutionCondition } from '../../../collections/collection.interface';
import { faSmileBeam } from '@fortawesome/free-regular-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Text } from '@consus/react-ui';
import { FlexContainer } from '@consus/react-ui';
import { WithTooltip } from '../../../lib/@consus/react-ui/WithTooltip/WithTooltip';

export interface HappinessProps {
    evolutionCondition: EvolutionCondition;
    "data-testid"?: string;
}

export const Happiness = ({ evolutionCondition, ...props }: HappinessProps) => {
    const tooltipId = `${evolutionCondition.pokemonId}-happiness-${evolutionCondition.happiness}`;
    return (<FlexContainer data-testid={"happiness"}
        align={'center'}
        gap='xxs'
        {...props}>
        <FontAwesomeIcon size='xs' icon={faSmileBeam} />
        <WithTooltip tooltipId={tooltipId} content={"Happiness"}>
            <Text size='xxs'>{evolutionCondition.happiness}</Text>
        </WithTooltip>
    </FlexContainer>)
};
