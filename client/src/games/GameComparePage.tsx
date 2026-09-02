import {useMemo, useState} from 'react';
import {Link, useSearchParams} from 'react-router-dom';
import styled from 'styled-components';
import {design, mobile} from './game.design';
import {MAX_COMPARED_GAMES, MIN_COMPARED_GAMES, useGameComparison, useGames} from './game.hooks';
import {
    applyComparisonFilters,
    COMPARE_PARAM,
    COMPARISON_MODES,
    ComparisonFilters,
    comparisonSummary,
    differs,
    modeLabel,
    parseComparedVersions,
} from './game.compare';
import {
    Body,
    CardGrid,
    Chip,
    ChipLink,
    Chips,
    Counter,
    CounterLabel,
    CounterText,
    CounterTotal,
    CounterValue,
    Divider,
    Empty,
    EmptyText,
    EmptyTitle,
    Header,
    HeaderRight,
    HeaderTop,
    Main,
    Page,
    Search,
    SearchIcon,
    SearchInput,
    SearchRow,
    Segmented,
    Subtitle,
    Tab,
    Title,
    Titles,
    Toolbar,
} from './game.layout';
import {GameSelectButton} from './components/GameSelectButton';
import {GameCompareCard} from './components/GameCompareCard';

/**
 * Los selectores van en una fila propia debajo de los títulos: son hasta tres y
 * no entran al lado del contador como el único selector del pokédex.
 */
const Selectors = styled.div`
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
    padding: 0 32px 16px;

    ${mobile} {
        padding: 0 16px 12px;
        gap: 8px;
    }
`;

const Slot = styled.div`
    display: flex;
    align-items: center;
    gap: 10px;
`;

const Versus = styled.span`
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 0.08em;
    color: ${design.textGhost};
`;

/** Resumen por juego: cuántos se consiguen y cuántos son exclusivos. */
const SummaryRow = styled.div`
    display: flex;
    align-items: stretch;
    gap: 10px;
    flex-wrap: wrap;
    padding: 0 32px 18px;

    ${mobile} {
        padding: 0 16px 14px;
    }
`;

const SummaryCard = styled.div`
    /* El tope de ancho las deja iguales comparando dos o tres juegos, en vez de
       estirarse a media pantalla cuando son dos. */
    flex: 1 1 180px;
    max-width: 320px;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: 10px 13px;
    border: 1px solid ${design.borderCard};
    border-radius: 12px;
    background: ${design.selectBg};
`;

const SummaryName = styled.span`
    font-size: 13px;
    font-weight: 800;
    color: ${design.text};
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
`;

const SummaryMeta = styled.span`
    font-size: 11px;
    font-weight: 700;
    color: ${design.textMuted};
    font-variant-numeric: tabular-nums;
`;

const SummaryExclusive = styled.span`
    font-size: 11px;
    font-weight: 800;
    color: ${design.accentText};
    font-variant-numeric: tabular-nums;
`;

/**
 * El segmentado del comparador tiene tres pestañas y a ancho de teléfono no le
 * deja lugar al buscador, así que ahí cada uno se queda con su propia fila (en
 * el pokédex, con dos pestañas, comparten una sola).
 */
const CompareSearchRow = styled(SearchRow)`
    ${mobile} {
        flex-wrap: wrap;
    }
`;

const CompareSearch = styled(Search)`
    ${mobile} {
        flex: 1 1 100%;
    }
`;

const BackIcon = () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10 6L4.5 12 10 18M4.5 12h15"/>
    </svg>
);

const emptyFilters: ComparisonFilters = {query: '', mode: 'diff', onlyIn: null};

export const GameComparePage = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const [games] = useGames();

    const selectedKeys = parseComparedVersions(searchParams.get(COMPARE_PARAM), MAX_COMPARED_GAMES);
    const [comparison, loading] = useGameComparison(selectedKeys);

    const [filters, setFilters] = useState<ComparisonFilters>(emptyFilters);
    const patch = (change: Partial<ComparisonFilters>) => setFilters((current) => ({...current, ...change}));

    /**
     * Los dos slots obligatorios están siempre a la vista, y aparece uno más
     * cuando ya se eligieron los anteriores: así se agrega el tercero sin que
     * haya un selector vacío colgando cuando ya están los tres.
     */
    const slots = Math.min(Math.max(selectedKeys.length + 1, MIN_COMPARED_GAMES), MAX_COMPARED_GAMES);
    const setKeys = (keys: string[]) => setSearchParams({[COMPARE_PARAM]: keys.join(',')}, {replace: true});

    const pickGame = (index: number, key: string) => {
        const keys = [...selectedKeys];
        keys[index] = key;
        setKeys([...new Set(keys.filter(Boolean))]);
    };

    const clearGame = (index: number) => setKeys(selectedKeys.filter((_key, i) => i !== index));

    const versions = comparison?.versions ?? [];
    const entries = comparison?.entries ?? [];

    const summary = useMemo(() => comparisonSummary(entries, versions), [entries, versions]);
    const visible = useMemo(() => applyComparisonFilters(entries, filters), [entries, filters]);
    const differenceCount = useMemo(() => entries.filter(differs).length, [entries]);

    const ready = !!comparison && selectedKeys.length >= MIN_COMPARED_GAMES;
    // El link de vuelta al pokédex apunta al primer juego comparado.
    const backUrl = selectedKeys.length ? `/juegos/${selectedKeys[0]}` : '/juegos';

    return (
        <Page>
            <Header>
                <HeaderTop>
                    <Titles>
                        <Title>Comparar juegos</Title>
                        <Subtitle>
                            Elegí 2 o 3 juegos y mirá qué pokémon están en uno y faltan en otro. Cuenta los que
                            aparecen salvajes y también los que se consiguen evolucionando algo del mismo juego.
                        </Subtitle>
                    </Titles>
                    <HeaderRight>
                        <ChipLink as={Link} to={backUrl}>
                            <BackIcon/>
                            Ver pokédex
                        </ChipLink>
                        {ready && (
                            <Counter>
                                <CounterText>
                                    <CounterValue>
                                        {differenceCount}<CounterTotal>/{entries.length}</CounterTotal>
                                    </CounterValue>
                                    <CounterLabel>Diferencias</CounterLabel>
                                </CounterText>
                            </Counter>
                        )}
                    </HeaderRight>
                </HeaderTop>

                <Selectors>
                    {Array.from({length: slots}, (_slot, index) => {
                        const key = selectedKeys[index];
                        const selected = games.find((game) => game.key === key);
                        // Cada selector ofrece sólo los juegos que no estén ya
                        // elegidos en otro slot.
                        const available = games.filter(
                            (game) => game.key === key || !selectedKeys.includes(game.key),
                        );

                        return (
                            <Slot key={index}>
                                {index > 0 && <Versus>VS</Versus>}
                                <GameSelectButton
                                    games={available}
                                    selected={selected}
                                    compact={true}
                                    kicker={`JUEGO ${index + 1}`}
                                    placeholder={index >= MIN_COMPARED_GAMES ? 'Agregar un tercero' : 'Elegí un juego'}
                                    onClear={key ? () => clearGame(index) : undefined}
                                    onSelect={(game) => pickGame(index, game.key)}
                                />
                            </Slot>
                        );
                    })}
                </Selectors>

                {ready && (
                    <SummaryRow>
                        {summary.map(({game, available, exclusive}) => (
                            <SummaryCard key={game.key}>
                                <SummaryName>{game.name}</SummaryName>
                                <SummaryMeta>{available} de {entries.length} conseguibles</SummaryMeta>
                                <SummaryExclusive>
                                    {exclusive === 0
                                        ? 'Sin exclusivos'
                                        : `${exclusive} exclusiv${exclusive === 1 ? 'o' : 'os'}`}
                                </SummaryExclusive>
                            </SummaryCard>
                        ))}
                    </SummaryRow>
                )}

                {ready && (
                    <Toolbar>
                        <CompareSearchRow>
                            <CompareSearch>
                                <SearchIcon/>
                                <SearchInput
                                    value={filters.query}
                                    onChange={(e) => patch({query: e.target.value})}
                                    placeholder={'Nombre o número'}
                                />
                            </CompareSearch>
                            <Segmented>
                                {COMPARISON_MODES.map((mode) => (
                                    <Tab
                                        key={mode.key}
                                        type={'button'}
                                        $active={filters.mode === mode.key}
                                        onClick={() => patch({mode: mode.key})}
                                    >
                                        {modeLabel(mode.key, versions.length)}
                                    </Tab>
                                ))}
                            </Segmented>
                        </CompareSearchRow>
                        <Divider/>
                        <Chips>
                            {versions.map((game) => (
                                <Chip
                                    key={game.key}
                                    type={'button'}
                                    $active={filters.onlyIn === game.key}
                                    onClick={() => patch({onlyIn: filters.onlyIn === game.key ? null : game.key})}
                                >
                                    Sólo en {game.name}
                                </Chip>
                            ))}
                        </Chips>
                    </Toolbar>
                )}
            </Header>

            <Body>
                <Main>
                    {selectedKeys.length < MIN_COMPARED_GAMES && (
                        <Empty>
                            <EmptyTitle>Elegí dos juegos</EmptyTitle>
                            <EmptyText>
                                Seleccioná los juegos arriba para ver qué pokémon están en uno y no en el otro.
                            </EmptyText>
                        </Empty>
                    )}

                    {ready && !loading && visible.length === 0 && (
                        <Empty>
                            <EmptyTitle>Sin resultados</EmptyTitle>
                            <EmptyText>
                                {filters.mode === 'diff' && !filters.query && !filters.onlyIn
                                    ? 'Estos juegos tienen exactamente los mismos pokémon.'
                                    : 'Probá quitando un filtro.'}
                            </EmptyText>
                        </Empty>
                    )}

                    {ready && visible.length > 0 && (
                        <CardGrid>
                            {visible.map((entry) => (
                                <GameCompareCard key={entry.pokemonId} entry={entry} versions={versions}/>
                            ))}
                        </CardGrid>
                    )}
                </Main>
            </Body>
        </Page>
    );
};
