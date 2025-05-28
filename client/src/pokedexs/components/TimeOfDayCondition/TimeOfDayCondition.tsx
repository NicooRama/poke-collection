import React from 'react';


import styled from 'styled-components';
import { EvolutionCondition } from '../../../collections/collection.interface';
import { FlexContainer } from '@consus/react-ui';
import { faSun, faMoon } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { WithTooltip } from '../../../lib/@consus/react-ui/WithTooltip/WithTooltip';
const Container = styled.div`
`

export interface TimeOfDayConditionProps {
    evolutionCondition: EvolutionCondition;
    "data-testid"?: string;
}

export const TimeOfDayCondition = ({ ...props }: TimeOfDayConditionProps) => {
    const tooltipId = `${props.evolutionCondition.pokemonId}-time-of-day-condition`;
    return (<FlexContainer data-testid={"time-of-day-condition"}
        {...props}>
            <WithTooltip tooltipId={tooltipId} content={props.evolutionCondition.timeOfDay === 'day' ? 'At day' : 'At night'}>
                <FontAwesomeIcon icon={props.evolutionCondition.timeOfDay === 'day' ? faSun : faMoon} size={'xs'}/>
            </WithTooltip>
    </FlexContainer>)
};
