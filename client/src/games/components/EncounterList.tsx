import {useState} from 'react';
import styled from 'styled-components';
import {conditionChipColors, design, mobile, VISIBLE_ENCOUNTERS} from '../game.design';
import {GameDexEntry} from '../game.interface';
import {encounterMethodLabel, evolutionDescription, visibleConditions} from '../game.messages';

const Detail = styled.div`
    padding: 0 13px 12px;
    display: flex;
    flex-direction: column;

    ${mobile} {
        padding: 0 12px 11px;
    }
`;

const Row = styled.div`
    display: grid;
    grid-template-columns: 1fr auto auto;
    align-items: center;
    gap: 10px;
    padding: 7px 0;
    border-top: 1px solid ${design.borderSoft};

    /* A ancho de teléfono las tres columnas no entran: el lugar (con sus chips)
       pasa a ocupar la fila completa y debajo van método/nivel y probabilidad. */
    ${mobile} {
        grid-template-columns: 1fr auto;
        gap: 4px 8px;
        padding: 6px 0;
    }
`;

const Place = styled.div`
    min-width: 0;
    display: flex;
    align-items: center;
    gap: 6px;
    flex-wrap: wrap;

    ${mobile} {
        grid-column: 1 / -1;
    }
`;

const PlaceName = styled.span`
    font-size: 13px;
    font-weight: 700;
    color: ${design.textStrong};
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    min-width: 0;

    ${mobile} {
        white-space: normal;
    }
`;

const Chip = styled.span<{ $bg: string; $color: string }>`
    flex: 0 0 auto;
    display: inline-flex;
    align-items: center;
    gap: 3px;
    padding: 1px 6px;
    border-radius: 5px;
    font-size: 10px;
    font-weight: 800;
    white-space: nowrap;
    background: ${({$bg}) => $bg};
    color: ${({$color}) => $color};
`;

const Meta = styled.span`
    font-size: 11px;
    font-weight: 700;
    color: ${design.textMuted};
    white-space: nowrap;
`;

const Chance = styled.span`
    font-size: 11px;
    font-weight: 800;
    color: ${design.text};
    font-variant-numeric: tabular-nums;
    min-width: 30px;
    text-align: right;
`;

const MoreButton = styled.button`
    align-self: flex-start;
    margin-top: 8px;
    margin-bottom: 8px;
    padding: 5px 10px;
    border: 1px solid ${design.moreBorder};
    background: ${design.moreBg};
    border-radius: 8px;
    cursor: pointer;
    font-family: inherit;
    font-size: 11px;
    font-weight: 800;
    color: ${design.accentTextDeep};
`;

const EvolutionRow = styled.div`
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 9px 0 2px;
    border-top: 1px solid ${design.borderSoft};

    ${mobile} {
        align-items: flex-start;
        flex-wrap: wrap;
        padding: 8px 0 2px;
    }
`;

const EvolutionTag = styled.span`
    padding: 2px 7px;
    border-radius: 6px;
    background: ${design.evoBg};
    color: ${design.evoText};
    font-size: 10px;
    font-weight: 800;
    flex: 0 0 auto;
`;

const EvolutionText = styled.span`
    font-size: 12px;
    font-weight: 600;
    color: ${design.textBody};
`;

const SunIcon = () => (
    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
        <circle cx="12" cy="12" r="4.2"/>
        <path d="M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6"/>
    </svg>
);

const MoonIcon = () => (
    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a6.8 6.8 0 0 0 10.5 10.5z"/>
    </svg>
);

interface Props {
    entry: GameDexEntry;
}

export const EncounterList = ({entry}: Props) => {
    const [expanded, setExpanded] = useState(false);
    const {encounters, evolvesFrom} = entry;

    const shown = expanded ? encounters : encounters.slice(0, VISIBLE_ENCOUNTERS);
    const hidden = encounters.length - VISIBLE_ENCOUNTERS;

    return (
        <Detail>
            {shown.map((encounter, index) => (
                <Row key={`${encounter.locationSlug}-${encounter.method}-${index}`}>
                    <Place>
                        <PlaceName>{encounter.location}</PlaceName>
                        {visibleConditions(encounter.conditions).map((condition) => {
                            const chip = conditionChipColors(condition);
                            return (
                                <Chip key={condition} $bg={chip.background} $color={chip.color}>
                                    {chip.day && <SunIcon/>}
                                    {chip.night && <MoonIcon/>}
                                    {condition}
                                </Chip>
                            );
                        })}
                    </Place>
                    <Meta>
                        {encounterMethodLabel(encounter.method)} · {encounter.minLevel === encounter.maxLevel
                        ? `Niv ${encounter.minLevel}`
                        : `Niv ${encounter.minLevel}-${encounter.maxLevel}`}
                    </Meta>
                    <Chance>{encounter.chance}%</Chance>
                </Row>
            ))}

            {hidden > 0 && (
                <MoreButton type={'button'} onClick={() => setExpanded(!expanded)}>
                    {expanded ? 'Ver menos' : `Ver ${hidden} ubicaci${hidden === 1 ? 'ón' : 'ones'} más`}
                </MoreButton>
            )}

            {evolvesFrom && (
                <EvolutionRow>
                    <EvolutionTag>EVOLUCIÓN</EvolutionTag>
                    <EvolutionText>
                        Evoluciona de {evolvesFrom.fromPokemonName} {evolutionDescription(evolvesFrom)}
                    </EvolutionText>
                </EvolutionRow>
            )}
        </Detail>
    );
};
