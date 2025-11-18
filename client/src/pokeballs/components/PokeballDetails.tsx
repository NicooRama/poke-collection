import { Pokeball } from '../pokeball.interface';
import { HeaderTitleCard, Text, FlexContainer } from '@consus/react-ui';
import styled from 'styled-components';
import { PokeballImage } from './PokeballImage';

const Container = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  grid-gap: 8px;

  p {
    margin: 0;
  }
`;

interface Props {
    pokeball: Pokeball;
    onEditClick: () => void;
}

export const PokeballDetails = ({ pokeball, onEditClick }: Props) => {
    return (
        <Container>
            <HeaderTitleCard text={pokeball.name} showBadge={false} active={true} onEditClick={onEditClick} />
            <FlexContainer direction='column' gap='xxs'>
                <Text size={'sm'} tag={'h2'}>Clave:</Text>
                <Text size={'sm'} weight={'semiBold'}>{pokeball.key}</Text>
            </FlexContainer>
            <FlexContainer direction='column' gap='xxs'>
                <Text size={'sm'} tag={'h2'}>Imagen:</Text>
                <FlexContainer align={'center'}>
                    <PokeballImage pokeball={pokeball} />
                    <Text size={'sm'} weight={'semiBold'}>{pokeball.image}</Text>
                </FlexContainer>
            </FlexContainer>
        </Container>
    );
};
