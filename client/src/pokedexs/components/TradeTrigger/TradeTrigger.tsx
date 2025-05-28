import { faExchangeAlt, faRecycle } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import React from 'react';


import styled from 'styled-components';
import { EvolutionCondition } from '../../../collections/collection.interface';
import { WithTooltip } from '../../../lib/@consus/react-ui/WithTooltip/WithTooltip';

const Container = styled.div`
`

export interface TradeTriggerProps {
    evolutionCondition: EvolutionCondition;
    "data-testid"?: string;
}

export const TradeTrigger = ({evolutionCondition, ...props}:TradeTriggerProps) => {
    const tooltipId = `${evolutionCondition.pokemonId}-trade-trigger`;
    
    return (<Container data-testid={"trade-trigger"}
        {...props}>
            <WithTooltip tooltipId={tooltipId} content={"Trade"}>
                <FontAwesomeIcon size='xs' icon={faExchangeAlt} />
            </WithTooltip>
    </Container>)
};
