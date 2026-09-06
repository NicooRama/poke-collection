import { faGraduationCap } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Text } from '@consus/react-ui';
import React from 'react';
import {FlexContainer} from "../../../lib/@consus/react-ui/legacy";
import { EvolutionCondition } from '../../../collections/collection.interface';
import styles from './KnowMove.module.css';

export interface KnowMoveProps {
    evolutionCondition: EvolutionCondition;
    "data-testid"?: string;
}

export const KnowMove = ({evolutionCondition, ...props}:KnowMoveProps) => {
    return (<FlexContainer align={'center'} gap='xs' data-testid={"know-move"}
        direction={'column'}
        {...props}>
            {/* <FontAwesomeIcon size='xs' icon={faGraduationCap} /> */}
            <Text className={styles.styledText} size='xxs' color='fade'>Conociendo</Text>
            <Text className={styles.styledText} size='xxs'>{evolutionCondition.knowMove.displayName}</Text>
    </FlexContainer>)
};
