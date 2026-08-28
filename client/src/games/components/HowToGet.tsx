import {Text} from '@consus/react-ui';
import styled from 'styled-components';
import {GameDexEntry} from '../game.interface';
import {encounterMethodLabel, evolutionDescription} from '../game.messages';

const List = styled.ul`
    margin: 0;
    padding: 0;
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 2px;
`;

const Row = styled.li`
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: ${({theme}) => theme.spacing.xxs}px;
`;

const Muted = styled(Text)`
    color: ${({theme}) => theme.colors.gray.darken};
`;

const Place = styled(Text)`
    font-weight: 600;
`;

/** Separador entre datos de una misma línea; queda más limpio que comas. */
const Dot = () => <Muted size={'xs'}>·</Muted>;

interface Props {
    entry: GameDexEntry;
}

export const HowToGet = ({entry}: Props) => {
    const {encounters, evolvesFrom} = entry;

    if (encounters.length > 0) {
        return (
            <List>
                {encounters.map((encounter, index) => (
                    <Row key={`${encounter.locationSlug}-${encounter.method}-${index}`}>
                        <Place size={'sm'}>{encounter.location}</Place>
                        <Dot/>
                        <Muted size={'sm'}>{encounterMethodLabel(encounter.method)}</Muted>
                        <Dot/>
                        <Muted size={'sm'}>
                            {encounter.minLevel === encounter.maxLevel
                                ? `Niv ${encounter.minLevel}`
                                : `Niv ${encounter.minLevel}-${encounter.maxLevel}`}
                        </Muted>
                        {encounter.chance > 0 && (
                            <>
                                <Dot/>
                                <Muted size={'sm'}>{encounter.chance}%</Muted>
                            </>
                        )}
                    </Row>
                ))}
            </List>
        );
    }

    if (evolvesFrom) {
        return (
            <Row>
                <Muted size={'sm'}>Evoluciona de</Muted>
                <Place size={'sm'}>{evolvesFrom.fromPokemonName}</Place>
                <Muted size={'sm'}>{evolutionDescription(evolvesFrom)}</Muted>
            </Row>
        );
    }

    return <Muted size={'sm'}>No se obtiene en este juego por medios normales (evento o intercambio externo)</Muted>;
};
