/** @jsxImportSource @emotion/react */
import { Card, Text } from '@consus/react-ui-v2';
import styled from '@emotion/styled';
import {Generation} from "../generation.interface";
import {EntityListCard} from "../../shared/components/entity-list-card/EntityListCard";

const StyledEntityListCard = styled(EntityListCard)`
  .entity-card-content {
    justify-content: center;   
  }
`

const Content = styled.div`
  display: flex;
  gap: ${({theme}: any) => theme.spacing.sm}px;
  flex-direction: column;
  place-items: center;
`

interface Props {
    generation: Generation;
    active: boolean;
}

function toRoman(num: number): string {
    const romanNumerals: [number, string][] = [
        [1000, 'M'],
        [900, 'CM'],
        [500, 'D'],
        [400, 'CD'],
        [100, 'C'],
        [90, 'XC'],
        [50, 'L'],
        [40, 'XL'],
        [10, 'X'],
        [9, 'IX'],
        [5, 'V'],
        [4, 'IV'],
        [1, 'I'],
    ];

    let result = '';

    romanNumerals.forEach(([decimal, roman]) => {
        while (num >= decimal) {
            result += roman;
            num -= decimal;
        }
    });

    return result;
}

export const GenerationCard = ({generation, active}: Props) => {
    return (
        <StyledEntityListCard active={active}>
            <Content>
                <Text size={'lg'} weight={'semiBold'}>{toRoman(generation.number)}</Text>
                <Text size={'sm'}>Hasta el {generation.lastPokemon}</Text>
            </Content>
        </StyledEntityListCard>
    )
};
