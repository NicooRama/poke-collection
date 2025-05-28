import React from 'react';


import styled from 'styled-components';
import { EvolutionCondition } from '../../../collections/collection.interface';
import { FlexContainer } from '@consus/react-ui';
import { faMobileAlt } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { WithTooltip } from '../../../lib/@consus/react-ui/WithTooltip/WithTooltip';
const Container = styled.div`
`

const StyledFontAwesomeIcon = styled(FontAwesomeIcon)`
    transform: rotate(180deg);
`

export interface TurnUpsideDownConditionProps {
    evolutionCondition: EvolutionCondition;
    "data-testid"?: string;
}

export const TurnUpsideDownCondition = ({evolutionCondition, ...props}:TurnUpsideDownConditionProps) => {
    const tooltipId = `${evolutionCondition.pokemonId}-turn-upside-down-condition`;
    return (<FlexContainer data-testid={"turn-upside-down-condition"}
        {...props}>
            <WithTooltip tooltipId={tooltipId} content={"Turn upside down (invert the screen)"}>
                <StyledFontAwesomeIcon size='lg' icon={faMobileAlt} />
            </WithTooltip>
    </FlexContainer>)
};
