import React from 'react';
import { EvolutionCondition } from '../../../collections/collection.interface';
import {FlexContainer} from "../../../lib/@consus/react-ui/legacy";
import { faMobileAlt } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { WithTooltip } from '../../../lib/@consus/react-ui/WithTooltip/WithTooltip';
import styles from './TurnUpsideDownCondition.module.css';

export interface TurnUpsideDownConditionProps {
    evolutionCondition: EvolutionCondition;
    "data-testid"?: string;
}

export const TurnUpsideDownCondition = ({evolutionCondition, ...props}:TurnUpsideDownConditionProps) => {
    const tooltipId = `${evolutionCondition.pokemonId}-turn-upside-down-condition`;
    return (<FlexContainer data-testid={"turn-upside-down-condition"}
        {...props}>
            <WithTooltip tooltipId={tooltipId} content={"Turn upside down (invert the screen)"}>
                <FontAwesomeIcon className={styles.styledFontAwesomeIcon} size='lg' icon={faMobileAlt} />
            </WithTooltip>
    </FlexContainer>)
};
