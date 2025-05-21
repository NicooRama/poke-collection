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

export interface ItemHeldProps {
    evolutionCondition: EvolutionCondition;
    "data-testid"?: string;
}

export const ItemHeld = ({ evolutionCondition, ...props }: ItemHeldProps) => {
    return (<Container data-testid={"item-held"}
        {...props}>
        <ItemImage src={evolutionCondition.heldItem.image} alt={evolutionCondition.heldItem.name} />
    </Container>)
};
