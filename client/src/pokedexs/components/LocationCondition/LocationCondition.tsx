import React from 'react';
import { faMapMarkerAlt } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { WithTooltip } from '../../../lib/@consus/react-ui/WithTooltip/WithTooltip';
import { EvolutionCondition } from '../../../collections/collection.interface';
import {FlexContainer} from "../../../lib/@consus/react-ui/legacy";
import { Text } from '@consus/react-ui';
import styles from './LocationCondition.module.css';

export interface LocationConditionProps {
    evolutionCondition: EvolutionCondition;
    "data-testid"?: string;
}

export const LocationCondition = ({ evolutionCondition, ...props }: LocationConditionProps) => {
    const tooltipId = `${evolutionCondition.pokemonId}-location-condition`;
    return (<FlexContainer align={'center'} gap='xs' data-testid={"know-move"}
        direction={'column'}
        {...props}>
        <FlexContainer align={'center'} gap='xs'>
            <WithTooltip tooltipId={tooltipId} content={"Location"}>
                <FontAwesomeIcon size='xs' icon={faMapMarkerAlt} />
            </WithTooltip>
            <Text className={styles.styledText} size='xxs' color='fade'>Estando en</Text>
        </FlexContainer>
        <Text className={styles.styledText} size='xxs'>{evolutionCondition.location.displayName}</Text>
    </FlexContainer>)
};
