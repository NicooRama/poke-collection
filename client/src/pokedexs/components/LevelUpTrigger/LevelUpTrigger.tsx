import React from 'react';
import { EvolutionCondition } from '../../../collections/collection.interface';
import { FlexContainer, Text } from '@consus/react-ui';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowUp } from '@fortawesome/free-solid-svg-icons';
import styled from 'styled-components';

const LevelText = styled(Text)`
    font-weight: 700;
`
export interface LevelUpTriggerProps {
    evolutionCondition: EvolutionCondition;
    "data-testid"?: string;
}

export const LevelUpTrigger = ({evolutionCondition}:LevelUpTriggerProps) => {
    return (<FlexContainer align={'baseline'} gap={'xxs'}>
        <FontAwesomeIcon size='xs' icon={faArrowUp} />
        <LevelText size='xs'>Lv {evolutionCondition.level}</LevelText>
    </FlexContainer>)
};
