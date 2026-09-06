import React from 'react';
import { EvolutionCondition } from '../../../collections/collection.interface';
import {Text} from "@consus/react-ui";
import {FlexContainer} from "../../../lib/@consus/react-ui/legacy";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowUp } from '@fortawesome/free-solid-svg-icons';
import styles from './LevelUpTrigger.module.css';
export interface LevelUpTriggerProps {
    evolutionCondition: EvolutionCondition;
    "data-testid"?: string;
}

export const LevelUpTrigger = ({evolutionCondition}:LevelUpTriggerProps) => {
    return (<FlexContainer align={'baseline'} gap={'xs'}>
        <FontAwesomeIcon size='xs' icon={faArrowUp} />
        <Text className={styles.levelText} size='xs'>Lv {evolutionCondition.level}</Text>
    </FlexContainer>)
};
