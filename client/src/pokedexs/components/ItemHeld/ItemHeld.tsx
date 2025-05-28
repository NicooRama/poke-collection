import React from 'react';


import styled from 'styled-components';
import { EvolutionCondition } from '../../../collections/collection.interface';
import { WithTooltip } from '../../../lib/@consus/react-ui/WithTooltip/WithTooltip';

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
    const tooltipId = `${evolutionCondition.pokemonId}-item-held-${evolutionCondition.heldItem.name}`;
    return (<Container data-testid={"item-held"}
        {...props}>
            <WithTooltip tooltipId={tooltipId} content={evolutionCondition.heldItem.displayName || evolutionCondition.heldItem.name}>
                <ItemImage src={evolutionCondition.heldItem.image} alt={evolutionCondition.heldItem.name} />
            </WithTooltip>
    </Container>)
};
