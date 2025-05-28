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

export interface UseItemTriggerProps {
    evolutionCondition: EvolutionCondition;
    "data-testid"?: string;
}

export const UseItemTrigger = ({evolutionCondition, ...props}:UseItemTriggerProps) => {
    const tooltipId = `${evolutionCondition.pokemonId}-use-item-${evolutionCondition.item.name}`;
    return (<Container data-testid={"use-item-trigger"}
        {...props}>
            <WithTooltip tooltipId={tooltipId} content={evolutionCondition.item.displayName || evolutionCondition.item.name}>
                <ItemImage src={evolutionCondition.item.image} alt={evolutionCondition.item.name} />
            </WithTooltip>
    </Container>)
};
