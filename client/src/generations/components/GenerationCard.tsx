import {EntityListCard, Text} from '@consus/react-ui';
import styled from 'styled-components';
import {Generation} from "../generation.interface";
import {numberToRoman} from "@consus/js-utils";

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

export const GenerationCard = ({generation, active}: Props) => {
    return (
        <StyledEntityListCard active={active}>
            <Content>
                <Text size={'lg'} weight={'semiBold'}>{numberToRoman(generation.number)}</Text>
                <Text size={'sm'}>Hasta el {generation.lastPokemon}</Text>
            </Content>
        </StyledEntityListCard>
    )
};
