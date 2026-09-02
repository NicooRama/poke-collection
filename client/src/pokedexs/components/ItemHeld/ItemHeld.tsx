import React from 'react';
import { EvolutionCondition } from '../../../collections/collection.interface';
import { WithTooltip } from '../../../lib/@consus/react-ui/WithTooltip/WithTooltip';
import styles from './ItemHeld.module.css';
import {cx} from '../../../shared/styles/cx';

export interface ItemHeldProps {
    evolutionCondition: EvolutionCondition;
    "data-testid"?: string;
}

export const ItemHeld = ({ evolutionCondition, ...props }: ItemHeldProps) => {
    const tooltipId = `${evolutionCondition.pokemonId}-item-held-${evolutionCondition.heldItem.name}`;
    return (<div data-testid={"item-held"}
        {...props} className={cx(styles.container, (props as {className?: string}).className)}>
            <WithTooltip tooltipId={tooltipId} content={evolutionCondition.heldItem.displayName || evolutionCondition.heldItem.name}>
                <img className={styles.itemImage} src={evolutionCondition.heldItem.image} alt={evolutionCondition.heldItem.name} />
            </WithTooltip>
    </div>)
};
