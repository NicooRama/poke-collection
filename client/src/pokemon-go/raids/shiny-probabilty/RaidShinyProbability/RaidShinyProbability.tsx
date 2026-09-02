import React from 'react';
import styles from './RaidShinyProbability.module.css';
import {cx} from '../../../../shared/styles/cx';

export interface RaidShinyProbabilityProps {
    "data-testid"?: string;
}

export const RaidShinyProbability = ({...props}:RaidShinyProbabilityProps) => {
    return (<div data-testid={"raid-shiny-probability"}
        {...props} className={cx(styles.container, (props as {className?: string}).className)}>
    </div>)
};
