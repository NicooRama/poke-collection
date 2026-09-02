import styled from 'styled-components';
import {design, mobile} from '../game.design';
import {GameAvailability, GameComparisonEntry, PlayableGame} from '../game.interface';
import {encounterMethodLabel} from '../game.messages';
import {exclusiveTo, isAvailable} from '../game.compare';

/**
 * Una tarjeta por pokémon con una fila por juego comparado. Reusa el lenguaje
 * de `GameDexCard` (mismo borde, misma cabecera con sprite + nombre + número)
 * pero el cuerpo, en vez del detalle de encuentros, es la grilla juego → cómo
 * se consigue.
 */
const Card = styled.div<{ $missing: boolean }>`
    border-radius: 16px;
    background: ${design.white};
    border: 1px solid ${({$missing}) => ($missing ? design.missingBorder : design.borderCard)};
    box-shadow: 0 1px 2px rgba(22, 24, 26, 0.04);
    overflow: hidden;
    height: 100%;
`;

const Head = styled.div`
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 14px 10px;

    ${mobile} {
        gap: 10px;
        padding: 11px 12px 9px;
    }
`;

const Sprite = styled.img`
    width: 48px;
    height: 48px;
    object-fit: contain;
    flex: 0 0 auto;

    ${mobile} {
        width: 44px;
        height: 44px;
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

const Name = styled.span`
    font-size: 16px;
    font-weight: 800;
    color: ${design.text};
    text-transform: capitalize;
    letter-spacing: -0.01em;
`;

const Number = styled.span`
    font-size: 11px;
    font-weight: 800;
    color: ${design.textGhost};
    font-variant-numeric: tabular-nums;
`;

/**
 * Titular de la tarjeta: de quién es exclusivo, en cuántos está, o que está en
 * todos. Tres tonos para que el titular se lea de un saltito: naranja el
 * exclusivo (lo que se viene a buscar), verde el que está en todos, neutro el
 * intermedio de tres juegos.
 */
type HeadlineTone = 'exclusive' | 'partial' | 'all';

const headlineColors: Record<HeadlineTone, { background: string; color: string }> = {
    exclusive: {background: design.pillBg, color: design.accentText},
    partial: {background: design.inputBg, color: design.textBody},
    all: {background: design.caughtBg, color: design.caught},
};

const Headline = styled.span<{ $tone: HeadlineTone }>`
    align-self: flex-start;
    padding: 2px 8px;
    border-radius: 7px;
    font-size: 11px;
    font-weight: 800;
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    background: ${({$tone}) => headlineColors[$tone].background};
    color: ${({$tone}) => headlineColors[$tone].color};
`;

const Rows = styled.div`
    padding: 0 14px 12px;
    display: flex;
    flex-direction: column;

    ${mobile} {
        padding: 0 12px 11px;
    }
`;

const Row = styled.div`
    display: grid;
    grid-template-columns: minmax(72px, auto) 1fr;
    align-items: center;
    gap: 10px;
    padding: 7px 0;
    border-top: 1px solid ${design.borderSoft};

    ${mobile} {
        grid-template-columns: 1fr;
        gap: 3px;
        padding: 7px 0 8px;
    }
`;

const GameName = styled.span`
    font-size: 12px;
    font-weight: 800;
    color: ${design.textStrong};
    white-space: nowrap;
`;

const Status = styled.span<{ $source: GameAvailability['source'] }>`
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-width: 0;
    font-size: 12px;
    font-weight: 700;
    color: ${({$source}) => {
        if ($source === 'wild') return design.textBody;
        if ($source === 'evolution') return design.evoText;
        return design.missing;
    }};
`;

const StatusText = styled.span`
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
`;

/** Los nombres vienen en minúscula de PokeAPI, igual que en el pokédex. */
const Species = styled.span`
    text-transform: capitalize;
`;

const Method = styled.span`
    flex: 0 0 auto;
    font-size: 10px;
    font-weight: 700;
    color: ${design.textFaint};
    white-space: nowrap;

    ${mobile} {
        display: none;
    }
`;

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

const YoutubeIcon = () => (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden={'true'}>
        <path d="M21.6 7.2a2.5 2.5 0 0 0-1.76-1.77C18.25 5 12 5 12 5s-6.25 0-7.84.43A2.5 2.5 0 0 0 2.4 7.2C2 8.82 2 12 2 12s0 3.18.4 4.8a2.5 2.5 0 0 0 1.76 1.77C5.75 19 12 19 12 19s6.25 0 7.84-.43a2.5 2.5 0 0 0 1.76-1.77C22 15.18 22 12 22 12s0-3.18-.4-4.8ZM10 15.2V8.8L15.5 12 10 15.2Z"/>
    </svg>
);

const CheckIcon = () => (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={design.caught}
         strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 12.5l5.2 5.2L20 7"/>
    </svg>
);

const EvolutionIcon = () => (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor"
         strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 12h13M13 6.5l5.5 5.5L13 17.5"/>
    </svg>
);

const CrossIcon = () => (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={design.missing}
         strokeWidth="3.2" strokeLinecap="round">
        <path d="M6 6l12 12M18 6L6 18"/>
    </svg>
);

const statusIcon = (source: GameAvailability['source']) => {
    if (source === 'wild') return <CheckIcon/>;
    if (source === 'evolution') return <EvolutionIcon/>;
    return <CrossIcon/>;
};

const statusText = (availability: GameAvailability) => {
    if (availability.source === 'wild') return availability.location ?? 'Aparece salvaje';
    if (availability.source === 'evolution') {
        return <>Evoluciona de <Species>{availability.evolvesFrom}</Species></>;
    }
    return 'No está';
};

/** Resumen de una línea, el equivalente al titular de `GameDexCard`. */
const headline = (entry: GameComparisonEntry, versions: PlayableGame[]): string => {
    const exclusive = exclusiveTo(entry);
    if (exclusive) {
        return `Sólo en ${versions.find((game) => game.key === exclusive)!.name}`;
    }

    const available = entry.availability.filter(isAvailable).length;
    // Ni salvaje ni por evolución en ninguno: en el juego real es de intercambio
    // o de evento, como Mew.
    if (available === 0) return 'En ninguno';
    if (available === versions.length) return versions.length > 2 ? 'En todos' : 'En los dos';
    return `En ${available} de ${versions.length}`;
};

const youtubeSearchUrl = (pokemonName: string, gameName: string) =>
    `https://www.youtube.com/results?search_query=${encodeURIComponent(`How to get ${pokemonName} in Pokemon ${gameName}`)}`;

interface Props {
    entry: GameComparisonEntry;
    versions: PlayableGame[];
}

export const GameCompareCard = ({entry, versions}: Props) => {
    const missingSomewhere = entry.availability.some((availability) => !isAvailable(availability));
    const tone: HeadlineTone = exclusiveTo(entry) ? 'exclusive' : missingSomewhere ? 'partial' : 'all';
    // El link de YouTube apunta al primer juego donde se consigue: es el que
    // tiene sentido buscar. Si no está en ninguno, al primero comparado.
    const searchGame = versions[entry.availability.findIndex(isAvailable)] ?? versions[0];

    return (
        <Card $missing={missingSomewhere}>
            <Head>
                <Sprite src={entry.image.normal} alt={entry.pokemonName} loading={'lazy'}/>
                <Info>
                    <NameRow>
                        <Name>{entry.pokemonName}</Name>
                        <Number>#{String(entry.pokemonId).padStart(3, '0')}</Number>
                        <YoutubeLink
                            href={youtubeSearchUrl(entry.pokemonName, searchGame.name)}
                            target={'_blank'}
                            rel={'noopener noreferrer'}
                            title={`Cómo conseguir ${entry.pokemonName} en ${searchGame.name} (YouTube)`}
                        >
                            <YoutubeIcon/>
                        </YoutubeLink>
                    </NameRow>
                    <Headline $tone={tone}>{headline(entry, versions)}</Headline>
                </Info>
            </Head>
            <Rows>
                {entry.availability.map((availability, index) => (
                    <Row key={availability.version}>
                        <GameName>{versions[index].name}</GameName>
                        <Status $source={availability.source}>
                            {statusIcon(availability.source)}
                            <StatusText>{statusText(availability)}</StatusText>
                            {availability.method && (
                                <Method>{encounterMethodLabel(availability.method)}</Method>
                            )}
                        </Status>
                    </Row>
                ))}
            </Rows>
        </Card>
    );
};
