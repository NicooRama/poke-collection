import { faExchangeAlt, faRecycle } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import React from 'react';


import styled from 'styled-components';
import { EvolutionCondition } from '../../../collections/collection.interface';

const Container = styled.div`
`

export interface TradeTriggerProps {
    evolutionCondition: EvolutionCondition;
    "data-testid"?: string;
}

export const TradeTrigger = ({evolutionCondition, ...props}:TradeTriggerProps) => {
    return (<Container data-testid={"trade-trigger"}
        {...props}>
        <FontAwesomeIcon size='xs' icon={faExchangeAlt} />
    </Container>)
};
