import React from 'react';


import styled from 'styled-components';
import { EvolutionCondition } from '../../../collections/collection.interface';
import { faFan } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { WithTooltip } from '../../../lib/@consus/react-ui/WithTooltip/WithTooltip';
import { FlexContainer } from '@consus/react-ui';

export interface SpinTriggerProps {
    evolutionCondition: EvolutionCondition;
    "data-testid"?: string;
}

export const SpinTrigger = ({ evolutionCondition, ...props }: SpinTriggerProps) => {
    const tooltipId = `${evolutionCondition.pokemonId}-spin-trigger`;
    return (<FlexContainer align={'baseline'} gap={'xxs'} {...props}>
        <WithTooltip tooltipId={tooltipId} content={"Spin"}>
            <FontAwesomeIcon size='xs' icon={faFan} />
        </WithTooltip>
    </FlexContainer>)
};
