import {useMemo, useState} from 'react';
import {Link, useNavigate, useParams} from 'react-router-dom';
import styled from 'styled-components';
import {design, mobile} from './game.design';
import {useGameDex, useGames, useSetCaught} from './game.hooks';
import {
    ALL_ZONES,
    applyFilters,
    CONDITION_FILTER_NAMES,
    DexFilters,
    groupByLocation,
    METHOD_FILTER_NAMES,
    zoneProgress,
} from './game.filters';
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
import {ProgressRing} from './components/ProgressRing';
import {ZoneNav} from './components/ZoneNav';
import {GameDexCard} from './components/GameDexCard';
import {GameDexCompactRow} from './components/GameDexCompactRow';
import {useLoggedIn} from '../authentication/authentication.hooks';
import {COMPARE_URL, compareUrlFor} from './game.compare';

/** Sin sesión el pokédex se ve completo, pero no hay dónde guardar el progreso. */
const SignInLink = styled(Link)`
    color: ${design.accentText};
    font-weight: 800;
    text-decoration: underline;
`;

/** Acciones del final de la barra: comparar y agrupar, empujadas a la derecha. */
const ToolbarEnd = styled.div`
    display: flex;
    align-items: center;
    gap: 10px;
    margin-left: auto;

    ${mobile} {
        margin-left: 0;
        gap: 8px;
    }
`;

const GroupButton = styled.button<{ $active: boolean }>`
    display: flex;
    align-items: center;
    gap: 7px;
    padding: 9px 14px;
    height: 40px;
    border-radius: 11px;
    cursor: pointer;
    font-family: inherit;
    font-size: 12px;
    font-weight: 800;
    white-space: nowrap;
    border: 1px solid ${({$active}) => ($active ? design.accent : design.borderControl)};
    background: ${({$active}) => ($active ? design.accent : design.white)};
    color: ${({$active}) => ($active ? design.white : design.textBody)};

    /* En mobile pasa a ser la píldora flotante del artboard de teléfono. */
    ${mobile} {
        display: none;
    }
`;

const Groups = styled.div`
    display: flex;
    flex-direction: column;
    gap: 22px;

    ${mobile} {
        gap: 16px;
    }
`;

const Group = styled.div`
    display: flex;
    flex-direction: column;
    gap: 10px;

    ${mobile} {
        gap: 8px;
    }
`;

const GroupHead = styled.div`
    display: flex;
    align-items: center;
    gap: 10px;

    ${mobile} {
        padding: 0 6px;
    }
`;

const GroupPlace = styled.span`
    font-size: 14px;
    font-weight: 800;
    color: ${design.text};

    ${mobile} {
        font-size: 13px;
    }
`;

const GroupRule = styled.span`
    flex: 1;
    height: 1px;
    background: ${design.borderRule};
`;

const GroupCount = styled.span`
    font-size: 11px;
    font-weight: 700;
    color: ${design.textFaint};
    white-space: nowrap;
`;

const CompactGrid = styled.div`
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 10px;

    ${mobile} {
        grid-template-columns: minmax(0, 1fr);
        gap: 8px;
    }
`;

/** Píldora flotante de agrupar, sólo en mobile (barra inferior del diseño). */
const FloatingBar = styled.div`
    display: none;

    ${mobile} {
        position: sticky;
        bottom: 0;
        z-index: 3;
        display: flex;
        justify-content: center;
        padding: 10px 14px 16px;
        background: linear-gradient(180deg, rgba(246, 245, 242, 0) 0%, rgba(246, 245, 242, 0.95) 42%, ${design.surface} 100%);
        pointer-events: none;
    }
`;

const FloatingButton = styled.button<{ $active: boolean }>`
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 11px 18px;
    border-radius: 999px;
    cursor: pointer;
    font-family: inherit;
    font-size: 13px;
    font-weight: 800;
    border: none;
    pointer-events: auto;
    color: ${design.white};
    background: ${({$active}) => ($active ? design.accent : design.text)};
    box-shadow: 0 8px 20px -8px rgba(22, 24, 26, 0.55);
`;

const GroupIcon = () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
        <path d="M4 6h16M4 12h10M4 18h6"/>
    </svg>
);

const CompareIcon = () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 7h11M4 17h11M15 3.5L18.5 7 15 10.5M15 13.5L18.5 17 15 20.5"/>
    </svg>
);

export const GameDexPage = () => {
    const navigate = useNavigate();
    const {version = ''} = useParams<{version: string }>();
    const isLoggedIn = useLoggedIn();

    const [games] = useGames();
    const [entries, loadingDex] = useGameDex(version);
    const setCaught = useSetCaught(version);

    const [filters, setFilters] = useState<DexFilters>({
        query: '',
        onlyMissing: false,
        zone: ALL_ZONES,
        method: null,
        condition: null,
    });
    const [grouped, setGrouped] = useState(false);

    const patch = (change: Partial<DexFilters>) => setFilters((current) => ({...current, ...change}));

    const selectedGame = games.find((game) => game.key === version);
    const caughtCount = entries.filter((entry) => entry.caught).length;
    const percent = entries.length ? Math.round((caughtCount / entries.length) * 100) : 0;

    const zones = useMemo(() => zoneProgress(entries), [entries]);
    const visible = useMemo(() => applyFilters(entries, filters), [entries, filters]);
    const groups = useMemo(() => (grouped ? groupByLocation(visible) : []), [grouped, visible]);

    const hasDex = !!version && entries.length > 0;
    const groupLabel = grouped ? 'Ver como lista' : 'Agrupar por ubicación';
    // El comparador arranca con el juego que se está viendo ya elegido.
    const compareUrl = version ? compareUrlFor([version]) : COMPARE_URL;

    return (
        <Page>
            <Header>
                <HeaderTop>
                    <Titles>
                        <Title>Pokédex por juego</Title>
                        <Subtitle>
                            {isLoggedIn ? (
                                <>
                                    Elegí un juego y marcá los que vas consiguiendo. Cada entrada muestra dónde
                                    encontrarlo, o de qué evoluciona si no aparece salvaje.
                                </>
                            ) : (
                                <>
                                    Elegí un juego para ver dónde encontrar cada pokémon, o de qué evoluciona si no
                                    aparece salvaje. <SignInLink to={'/ingresar'}>Ingresá</SignInLink> para ir marcando
                                    los que conseguís.
                                </>
                            )}
                        </Subtitle>
                    </Titles>
                    <HeaderRight>
                        <GameSelectButton
                            games={games}
                            selected={selectedGame}
                            onSelect={(game) => navigate(`/juegos/${game.key}`)}
                        />
                        {hasDex && (
                            <Counter>
                                <CounterText>
                                    {/* Sin sesión no hay capturados: el contador
                                        pasa a ser el tamaño de la pokédex. */}
                                    <CounterValue>
                                        {isLoggedIn ? (
                                            <>{caughtCount}<CounterTotal>/{entries.length}</CounterTotal></>
                                        ) : entries.length}
                                    </CounterValue>
                                    <CounterLabel>{selectedGame?.pokedexName ?? 'Pokédex'}</CounterLabel>
                                </CounterText>
                                {isLoggedIn && <ProgressRing percent={percent}/>}
                            </Counter>
                        )}
                    </HeaderRight>
                </HeaderTop>

                <Toolbar>
                    {version && (
                        <SearchRow>
                            <Search>
                                <SearchIcon/>
                                <SearchInput
                                    value={filters.query}
                                    onChange={(e) => patch({query: e.target.value})}
                                    placeholder={'Nombre o número'}
                                />
                            </Search>
                            {/* "Faltantes" filtra por progreso, así que sólo
                                tiene sentido con sesión. */}
                            {isLoggedIn && (
                                <Segmented>
                                    <Tab type={'button'} $active={!filters.onlyMissing} onClick={() => patch({onlyMissing: false})}>Todos</Tab>
                                    <Tab type={'button'} $active={filters.onlyMissing} onClick={() => patch({onlyMissing: true})}>Faltantes</Tab>
                                </Segmented>
                            )}
                        </SearchRow>
                    )}
                    {version && (
                        <>
                            <Divider/>
                            <Chips>
                                {METHOD_FILTER_NAMES.map((method) => (
                                    <Chip
                                        key={method}
                                        type={'button'}
                                        $active={filters.method === method}
                                        onClick={() => patch({method: filters.method === method ? null : method})}
                                    >
                                        {method}
                                    </Chip>
                                ))}
                                {CONDITION_FILTER_NAMES.map((condition) => (
                                    <Chip
                                        key={condition}
                                        type={'button'}
                                        $active={filters.condition === condition}
                                        onClick={() => patch({condition: filters.condition === condition ? null : condition})}
                                    >
                                        {condition}
                                    </Chip>
                                ))}
                            </Chips>
                        </>
                    )}
                    <ToolbarEnd>
                        <ChipLink as={Link} to={compareUrl}>
                            <CompareIcon/>
                            Comparar juegos
                        </ChipLink>
                        {version && (
                            <GroupButton type={'button'} $active={grouped} onClick={() => setGrouped(!grouped)}>
                                <GroupIcon/>
                                {groupLabel}
                            </GroupButton>
                        )}
                    </ToolbarEnd>
                </Toolbar>
            </Header>

            <Body>
                {hasDex && (
                    <ZoneNav
                        zones={zones}
                        selected={filters.zone}
                        showProgress={isLoggedIn}
                        onSelect={(zone) => patch({zone})}
                    />
                )}

                <Main>
                    {!version && (
                        <Empty>
                            <EmptyTitle>Elegí un juego</EmptyTitle>
                            <EmptyText>Seleccioná uno arriba para ver su pokédex.</EmptyText>
                        </Empty>
                    )}

                    {version && !loadingDex && visible.length === 0 && (
                        <Empty>
                            <EmptyTitle>Sin resultados</EmptyTitle>
                            <EmptyText>Probá quitando un filtro.</EmptyText>
                        </Empty>
                    )}

                    {version && !grouped && visible.length > 0 && (
                        <CardGrid>
                            {visible.map((entry) => (
                                <GameDexCard
                                    key={entry.pokemonId}
                                    entry={entry}
                                    gameName={selectedGame?.name}
                                    canTrack={isLoggedIn}
                                    onToggle={setCaught}
                                />
                            ))}
                        </CardGrid>
                    )}

                    {version && grouped && visible.length > 0 && (
                        <Groups>
                            {groups.map((group) => (
                                <Group key={group.place}>
                                    <GroupHead>
                                        <GroupPlace>{group.place}</GroupPlace>
                                        <GroupRule/>
                                        <GroupCount>{group.entries.length} pokémon</GroupCount>
                                    </GroupHead>
                                    <CompactGrid>
                                        {group.entries.map((entry) => (
                                            <GameDexCompactRow
                                                key={entry.pokemonId}
                                                entry={entry}
                                                canTrack={isLoggedIn}
                                                onToggle={setCaught}
                                            />
                                        ))}
                                    </CompactGrid>
                                </Group>
                            ))}
                        </Groups>
                    )}
                </Main>
            </Body>

            {hasDex && (
                <FloatingBar>
                    <FloatingButton type={'button'} $active={grouped} onClick={() => setGrouped(!grouped)}>
                        <GroupIcon/>
                        {groupLabel}
                    </FloatingButton>
                </FloatingBar>
            )}
        </Page>
    );
};
