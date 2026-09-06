import React from 'react';
import { EvolutionCondition } from '../../../collections/collection.interface';
import { faSmileBeam } from '@fortawesome/free-regular-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Text } from '@consus/react-ui';
import {FlexContainer} from "../../../lib/@consus/react-ui/legacy";
import { WithTooltip } from '../../../lib/@consus/react-ui/WithTooltip/WithTooltip';

export interface HappinessProps {
    evolutionCondition: EvolutionCondition;
    "data-testid"?: string;
}

export const Happiness = ({ evolutionCondition, ...props }: HappinessProps) => {
    const tooltipId = `${evolutionCondition.pokemonId}-happiness-${evolutionCondition.happiness}`;
    return (<FlexContainer data-testid={"happiness"}
        align={'center'}
        gap='xs'
        {...props}>
        <FontAwesomeIcon size='xs' icon={faSmileBeam} />
        <WithTooltip tooltipId={tooltipId} content={"Happiness"}>
            <Text size='xxs'>{evolutionCondition.happiness}</Text>
        </WithTooltip>
    </FlexContainer>)
};
