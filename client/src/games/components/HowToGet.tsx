import {useState} from 'react';
import {Text} from '@consus/react-ui';
import styled from 'styled-components';
import {GameDexEntry} from '../game.interface';
import {encounterMethodLabel, evolutionDescription, visibleConditions} from '../game.messages';

/**
 * Zubat en Crystal tiene 28 zonas. Mostrarlas todas convierte una fila en media
 * pantalla y rompe el escaneo vertical de la lista, así que se recortan a las
 * más probables (vienen ordenadas por chance) y el resto va detrás del toggle.
 */
const VISIBLE_ENCOUNTERS = 5;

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

/**
 * Las condiciones van como chip y no como un dato más de la línea: son
 * restricciones ("solo de noche"), no atributos del encuentro, y tienen que
 * saltar a la vista al escanear la lista.
 */
const Condition = styled.span`
    padding: 1px ${({theme}) => theme.spacing.xxs}px;
    border-radius: 3px;
    background: ${({theme}) => theme.colors.primary.white};
    border: 1px solid ${({theme}) => theme.colors.primary.lightest};
    color: ${({theme}) => theme.colors.gray.black};
    font-size: 11px;
    line-height: 1.4;
    white-space: nowrap;
`;

const ToggleButton = styled.button`
    align-self: flex-start;
    margin-top: 2px;
    padding: 0;
    border: none;
    background: none;
    cursor: pointer;
    font-size: 12px;
    font-weight: 600;
    color: ${({theme}) => theme.colors.primary.darken};

    &:hover {
        text-decoration: underline;
    }
`;

interface Props {
    entry: GameDexEntry;
}

export const HowToGet = ({entry}: Props) => {
    const {encounters, evolvesFrom} = entry;
    const [expanded, setExpanded] = useState(false);

    if (encounters.length > 0) {
        const hidden = encounters.length - VISIBLE_ENCOUNTERS;
        const shown = expanded ? encounters : encounters.slice(0, VISIBLE_ENCOUNTERS);

        return (
            <List>
                {shown.map((encounter, index) => (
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
                        {/* Condiciones tipo "De noche" o "Invierno": sin esto un
                            encuentro nocturno de Gen 2 se lee como si fuera siempre. */}
                        {visibleConditions(encounter.conditions).map((condition) => (
                            <Condition key={condition}>{condition}</Condition>
                        ))}
                    </Row>
                ))}
                {hidden > 0 && (
                    <ToggleButton type={'button'} onClick={() => setExpanded(!expanded)}>
                        {expanded ? 'Ver menos' : `Ver ${hidden} ubicaci${hidden === 1 ? 'ón' : 'ones'} más`}
                    </ToggleButton>
                )}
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
