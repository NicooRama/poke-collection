import styled from 'styled-components';
import {design, mobile} from '../game.design';
import {GameDexEntry} from '../game.interface';
import {encounterMethodLabel, evolutionDescription} from '../game.messages';
import {CheckIcon, Mark} from './GameDexCard';

/** Fila del modo "Agrupar por ubicación": una línea por pokémon, sin detalle. */
const Row = styled.div<{ $caught: boolean; $clickable: boolean }>`
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 9px 11px;
    border-radius: 14px;
    background: ${design.white};
    border: 1px solid ${({$caught}) => ($caught ? design.caughtBorder : design.borderCard)};
    cursor: ${({$clickable}) => ($clickable ? 'pointer' : 'default')};
    opacity: ${({$caught}) => ($caught ? 0.72 : 1)};
`;

const Sprite = styled.img`
    width: 40px;
    height: 40px;
    object-fit: contain;
    flex: 0 0 auto;

    ${mobile} {
        width: 38px;
        height: 38px;
    }
`;

const Info = styled.div`
    flex: 1;
    min-width: 0;
`;

const Name = styled.div`
    font-size: 14px;
    font-weight: 800;
    color: ${design.text};
    text-transform: capitalize;
`;

const Line = styled.div`
    font-size: 11px;
    font-weight: 600;
    color: ${design.textMuted};
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
`;

const Number = styled.span`
    font-size: 11px;
    font-weight: 800;
    color: ${design.textGhost};
    font-variant-numeric: tabular-nums;
`;

interface Props {
    entry: GameDexEntry;
    /** Sin sesión no hay progreso que marcar: ni check ni click en la fila. */
    canTrack?: boolean;
    onToggle: (pokemonId: number, caught: boolean) => void;
}

export const GameDexCompactRow = ({entry, canTrack = true, onToggle}: Props) => {
    const best = entry.encounters[0];
    const line = best
        ? `${encounterMethodLabel(best.method)} · ${best.minLevel === best.maxLevel ? `Niv ${best.minLevel}` : `Niv ${best.minLevel}-${best.maxLevel}`} · ${best.chance}%`
        : entry.evolvesFrom
            ? `Evoluciona de ${entry.evolvesFrom.fromPokemonName} ${evolutionDescription(entry.evolvesFrom)}`
            : 'Sin vía conocida';

    return (
        <Row
            $caught={entry.caught}
            $clickable={canTrack}
            onClick={canTrack ? () => onToggle(entry.pokemonId, !entry.caught) : undefined}
        >
            {canTrack && (
                <Mark $caught={entry.caught}>
                    <CheckIcon caught={entry.caught} size={13}/>
                </Mark>
            )}
            <Sprite src={entry.image.normal} alt={entry.pokemonName} loading={'lazy'}/>
            <Info>
                <Name>{entry.pokemonName}</Name>
                <Line>{line}</Line>
            </Info>
            <Number>#{String(entry.entryNumber).padStart(3, '0')}</Number>
        </Row>
    );
};
