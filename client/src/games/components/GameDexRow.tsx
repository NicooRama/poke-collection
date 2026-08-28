import {Checkbox, Text} from '@consus/react-ui';
import styled, {css} from 'styled-components';
import {GameDexEntry} from '../game.interface';
import {HowToGet} from './HowToGet';

const Row = styled.li<{ $caught: boolean }>`
    display: grid;
    grid-template-columns: auto 56px 1fr;
    align-items: start;
    gap: ${({theme}) => theme.spacing.sm}px;
    padding: ${({theme}) => theme.spacing.sm}px;
    border-bottom: 1px solid ${({theme}) => theme.colors.gray.lightest};
    transition: opacity 120ms ease, background 120ms ease;

    ${({$caught, theme}) => $caught && css`
        opacity: 0.55;
        background: ${theme.colors.gray.light};
    `}

    &:hover {
        background: ${({theme}) => theme.colors.gray.light};
    }
`;

const Sprite = styled.img`
    width: 56px;
    height: 56px;
    object-fit: contain;
    image-rendering: auto;
`;

const Info = styled.div`
    display: flex;
    flex-direction: column;
    gap: ${({theme}) => theme.spacing.xxs}px;
    min-width: 0;
`;

const Header = styled.div`
    display: flex;
    align-items: baseline;
    gap: ${({theme}) => theme.spacing.xs}px;
`;

const Number = styled(Text)`
    color: ${({theme}) => theme.colors.gray.darken};
    font-variant-numeric: tabular-nums;
`;

const Name = styled(Text)<{ $caught: boolean }>`
    text-transform: capitalize;
    ${({$caught}) => $caught && css`text-decoration: line-through;`}
`;

const CheckWrapper = styled.div`
    padding-top: ${({theme}) => theme.spacing.xs}px;
`;

interface Props {
    entry: GameDexEntry;
    onToggle: (pokemonId: number, caught: boolean) => void;
}

export const GameDexRow = ({entry, onToggle}: Props) => (
    <Row $caught={entry.caught}>
        <CheckWrapper>
            <Checkbox
                checked={entry.caught}
                onChange={(checked: boolean) => onToggle(entry.pokemonId, checked)}
            />
        </CheckWrapper>
        <Sprite src={entry.image.normal} alt={entry.pokemonName} loading={'lazy'}/>
        <Info>
            <Header>
                <Number size={'sm'}>#{String(entry.entryNumber).padStart(3, '0')}</Number>
                <Name size={'md'} weight={'semiBold'} $caught={entry.caught}>{entry.pokemonName}</Name>
            </Header>
            <HowToGet entry={entry}/>
        </Info>
    </Row>
);
