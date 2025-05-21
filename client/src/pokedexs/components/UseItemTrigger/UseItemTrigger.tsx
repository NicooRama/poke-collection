import React from 'react';


import styled from 'styled-components';
import { EvolutionCondition } from '../../../collections/collection.interface';

const Container = styled.div`
display: flex;
`

const ItemImage = styled.img`
    width: 25px;
    height: 25px;
`

export interface UseItemTriggerProps {
    evolutionCondition: EvolutionCondition;
    "data-testid"?: string;
}

export const UseItemTrigger = ({evolutionCondition, ...props}:UseItemTriggerProps) => {
    return (<Container data-testid={"use-item-trigger"}
        {...props}>
            <ItemImage src={evolutionCondition.item.image} alt={evolutionCondition.item.name} />
    </Container>)
};
