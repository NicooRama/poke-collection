import React from 'react';
import { EvolutionCondition } from '../../../collections/collection.interface';
import { WithTooltip } from '../../../lib/@consus/react-ui/WithTooltip/WithTooltip';
import styles from './UseItemTrigger.module.css';
import {cx} from '../../../shared/styles/cx';

export interface UseItemTriggerProps {
    evolutionCondition: EvolutionCondition;
    "data-testid"?: string;
}

export const UseItemTrigger = ({evolutionCondition, ...props}:UseItemTriggerProps) => {
    const tooltipId = `${evolutionCondition.pokemonId}-use-item-${evolutionCondition.item.name}`;
    return (<div data-testid={"use-item-trigger"}
        {...props} className={cx(styles.container, (props as {className?: string}).className)}>
            <WithTooltip tooltipId={tooltipId} content={evolutionCondition.item.displayName || evolutionCondition.item.name}>
                <img className={styles.itemImage} src={evolutionCondition.item.image} alt={evolutionCondition.item.name} />
            </WithTooltip>
    </div>)
};
