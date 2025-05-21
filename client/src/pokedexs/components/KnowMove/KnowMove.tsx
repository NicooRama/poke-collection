import { faGraduationCap } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Text } from '@consus/react-ui';
import React from 'react';
import { FlexContainer } from '@consus/react-ui';

import styled from 'styled-components';
import { EvolutionCondition } from '../../../collections/collection.interface';

export interface KnowMoveProps {
    evolutionCondition: EvolutionCondition;
    "data-testid"?: string;
}

const StyledText = styled(Text)`
    align-self: center;
`

export const KnowMove = ({evolutionCondition, ...props}:KnowMoveProps) => {
    return (<FlexContainer align={'center'} gap='xxs' data-testid={"know-move"}
        direction={'column'}
        {...props}>
            {/* <FontAwesomeIcon size='xs' icon={faGraduationCap} /> */}
            <StyledText size='xxs' color='fade'>Conociendo</StyledText>
            <StyledText size='xxs'>{evolutionCondition.knowMove.displayName}</StyledText>
    </FlexContainer>)
};
