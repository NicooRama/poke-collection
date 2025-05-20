
import { Card, CardFooter, Description, Divider, mobileMediaQuery, Text } from '@consus/react-ui';
import { Pokedex } from '../pokedex.interface';
import styled from 'styled-components';

interface Props {
  pokedex: Pokedex;
  onClick: (pokedex: Pokedex) => void;
}

const PokedexCardContainer = styled(Card)`
        &:hover {
        cursor: pointer;
        background-color: ${({ theme }: any) => theme.colors.primary.light};
        }
`

export const PokedexCard = ({
  pokedex,
  onClick }: Props) => {
  return (<PokedexCardContainer onClick={() => onClick(pokedex)}>
    <Text size={'lg'} weight={'semiBold'}>{pokedex.name}</Text>
    <Text size={'xs'}>{pokedex.region}</Text>
    <Text size={'sm'}>{pokedex.entriesNumber}</Text>
  </PokedexCardContainer>)
};
