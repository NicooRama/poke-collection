import { Pokeball } from '../pokeball.interface';
import { EntityListCard, Text, FlexContainer } from '@consus/react-ui';
import styled from 'styled-components';
import { PokeballImage } from './PokeballImage';

interface Props {
    pokeball: Pokeball;
    className?: string;
    onClickRemove: (event: any) => void;
    [props: string]: any;
}

const Content = styled.div`
    display: flex;
    flex-direction: row;
    justify-content: center;
    align-items: center;
    gap: ${props => props.theme.spacing.sm}px;
`;

export const PokeballCard = ({ pokeball, onClickRemove, className = '', ...props }: Props) => {
    return (
        <EntityListCard
            className={className}
            confirmationRemoveMessage={'¿Estas seguro que queres eliminar la pokeball?'}
            onClickRemove={onClickRemove}
            {...props}
        >
            <Content>
                <PokeballImage pokeball={pokeball} />
                <FlexContainer align={'center'} gap='xxs'>
                    <Text size="sm" weight="semiBold">
                        {pokeball.name}
                    </Text>
                    <Text size="xs" color='fade'>
                        ({pokeball.key})
                    </Text>
                </FlexContainer>
            </Content>
        </EntityListCard>
    );
};
