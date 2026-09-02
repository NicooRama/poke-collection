import {faExchangeAlt} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import React from 'react';
import { EvolutionCondition } from '../../../collections/collection.interface';
import { WithTooltip } from '../../../lib/@consus/react-ui/WithTooltip/WithTooltip';
import styles from './TradeTrigger.module.css';
import {cx} from '../../../shared/styles/cx';

export interface TradeTriggerProps {
    evolutionCondition: EvolutionCondition;
    "data-testid"?: string;
}

export const TradeTrigger = ({evolutionCondition, ...props}:TradeTriggerProps) => {
    const tooltipId = `${evolutionCondition.pokemonId}-trade-trigger`;
    return (<div data-testid={"trade-trigger"}
        {...props} className={cx(styles.container, (props as {className?: string}).className)}>
            <WithTooltip tooltipId={tooltipId} content={"Trade"}>
                <FontAwesomeIcon size='xs' icon={faExchangeAlt} />
            </WithTooltip>
    </div>)
};
