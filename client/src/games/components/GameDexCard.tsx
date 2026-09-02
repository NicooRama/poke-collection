import styled from 'styled-components';
import {design, mobile} from '../game.design';
import {GameDexEntry} from '../game.interface';
import {encounterMethodLabel} from '../game.messages';
import {EncounterList} from './EncounterList';

const Card = styled.div<{ $caught: boolean }>`
    border-radius: 16px;
    background: ${design.white};
    border: 1px solid ${({$caught}) => ($caught ? design.caughtBorder : design.borderCard)};
    box-shadow: 0 1px 2px rgba(22, 24, 26, 0.04);
    overflow: hidden;
    opacity: ${({$caught}) => ($caught ? 0.72 : 1)};
    transition: opacity 140ms ease;
    height: 100%;
`;

const Head = styled.div`
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 13px 14px;

    ${mobile} {
        gap: 12px;
        padding: 11px 12px 11px 11px;
    }
`;

export const Mark = styled.div<{ $caught: boolean }>`
    flex: 0 0 auto;
    width: 26px;
    height: 26px;
    border-radius: 9px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 2px solid ${({$caught}) => ($caught ? design.caught : design.checkboxBorder)};
    background: ${({$caught}) => ($caught ? design.caught : design.white)};
`;

const Sprite = styled.img`
    width: 52px;
    height: 52px;
    object-fit: contain;
    flex: 0 0 auto;

    ${mobile} {
        width: 46px;
        height: 46px;
    }
`;

const Info = styled.div`
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 4px;
`;

const NameRow = styled.div`
    display: flex;
    align-items: center;
    gap: 8px;
`;

/** Atajo a la búsqueda "How to get X in Y" en YouTube. */
const YoutubeLink = styled.a`
    flex: 0 0 auto;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-left: auto;
    color: ${design.textGhost};
    transition: color 120ms ease;

    &:hover {
        color: #FF0033;
    }
`;

const Name = styled.span`
    font-size: 17px;
    font-weight: 800;
    color: ${design.text};
    text-transform: capitalize;
    letter-spacing: -0.01em;

    ${mobile} {
        font-size: 16px;
    }
`;

const Number = styled.span`
    font-size: 11px;
    font-weight: 800;
    color: ${design.textGhost};
    font-variant-numeric: tabular-nums;
`;

const HeadlineRow = styled.div`
    display: flex;
    align-items: center;
    gap: 7px;
`;

const Pill = styled.span<{ $wild: boolean }>`
    padding: 2px 8px;
    border-radius: 7px;
    font-size: 11px;
    font-weight: 800;
    max-width: 190px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;

    ${mobile} {
        max-width: 150px;
    }
    background: ${({$wild}) => ($wild ? design.pillBg : design.evoBg)};
    color: ${({$wild}) => ($wild ? design.accentText : design.evoText)};
`;

const HeadlineMeta = styled.span`
    font-size: 11px;
    font-weight: 700;
    color: ${design.textFaint};
    white-space: nowrap;
`;

const YoutubeIcon = () => (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden={'true'}>
        <path d="M21.6 7.2a2.5 2.5 0 0 0-1.76-1.77C18.25 5 12 5 12 5s-6.25 0-7.84.43A2.5 2.5 0 0 0 2.4 7.2C2 8.82 2 12 2 12s0 3.18.4 4.8a2.5 2.5 0 0 0 1.76 1.77C5.75 19 12 19 12 19s6.25 0 7.84-.43a2.5 2.5 0 0 0 1.76-1.77C22 15.18 22 12 22 12s0-3.18-.4-4.8ZM10 15.2V8.8L15.5 12 10 15.2Z"/>
    </svg>
);

export const CheckIcon =({caught, size = 15}: { caught: boolean; size?: number }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
         stroke={caught ? design.white : 'transparent'}
         strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 12.5l5.2 5.2L20 7"/>
    </svg>
);

interface Props {
    entry: GameDexEntry;
    gameName?: string;
    /** Sin sesión no hay progreso que marcar, así que el check no se dibuja. */
    canTrack?: boolean;
    onToggle: (pokemonId: number, caught: boolean) => void;
}

const youtubeSearchUrl = (pokemonName: string, gameName?: string) => {
    const query = `How to get ${pokemonName} in Pokemon ${gameName ?? 'Pokemon'}`;
    return `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
};

export const GameDexCard = ({entry, gameName, canTrack = true, onToggle}: Props) => {
    const best = entry.encounters[0];

    return (
        <Card $caught={entry.caught}>
            <Head>
                {canTrack && (
                    <Mark $caught={entry.caught} onClick={() => onToggle(entry.pokemonId, !entry.caught)}>
                        <CheckIcon caught={entry.caught}/>
                    </Mark>
                )}
                <Sprite src={entry.image.normal} alt={entry.pokemonName} loading={'lazy'}/>
                <Info>
                    <NameRow>
                        <Name>{entry.pokemonName}</Name>
                        <Number>#{String(entry.entryNumber).padStart(3, '0')}</Number>
                        <YoutubeLink
                            href={youtubeSearchUrl(entry.pokemonName, gameName)}
                            target={'_blank'}
                            rel={'noopener noreferrer'}
                            title={`Cómo conseguir ${entry.pokemonName}${gameName ? ` en ${gameName}` : ''} (YouTube)`}
                        >
                            <YoutubeIcon/>
                        </YoutubeLink>
                    </NameRow>
                    <HeadlineRow>
                        {/* Resumen de una línea: la mejor ubicación, o el hecho
                            de que sólo se consigue evolucionando. */}
                        <Pill $wild={!!best}>{best ? best.location : 'No aparece salvaje'}</Pill>
                        {best && (
                            <HeadlineMeta>{encounterMethodLabel(best.method)} · {best.chance}%</HeadlineMeta>
                        )}
                    </HeadlineRow>
                </Info>
            </Head>
            <EncounterList entry={entry}/>
        </Card>
    );
};
