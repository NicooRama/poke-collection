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
import {GameSelectButton} from './components/GameSelectButton';
import {ProgressRing} from './components/ProgressRing';
import {ZoneNav} from './components/ZoneNav';
import {GameDexCard} from './components/GameDexCard';
import {GameDexCompactRow} from './components/GameDexCompactRow';
import {useLoggedIn} from '../authentication/authentication.hooks';

/**
 * La pantalla fluye con el documento en vez de ser un frame de alto fijo con
 * scroll interno: el artboard del diseño es una maqueta de 1180x820, pero acá
 * vive dentro del layout de la app y no controla su propio alto.
 */
const Page = styled.div`
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    background: ${design.surface};
`;

const Header = styled.header`
    background: ${design.white};
    border-bottom: 1px solid ${design.border};
`;

const HeaderTop = styled.div`
    padding: 22px 32px 12px;
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 32px;

    ${mobile} {
        flex-direction: column;
        gap: 16px;
        padding: 16px 16px 12px;
    }
`;

const Titles = styled.div`
    display: flex;
    flex-direction: column;
    gap: 6px;
    min-width: 0;
`;

const Title = styled.h1`
    margin: 0;
    font-size: 26px;
    font-weight: 800;
    letter-spacing: -0.02em;
    color: ${design.text};

    ${mobile} {
        font-size: 21px;
    }
`;

const Subtitle = styled.p`
    margin: 0;
    max-width: 560px;
    font-size: 14px;
    font-weight: 600;
    line-height: 1.5;
    color: ${design.textMuted};

    ${mobile} {
        font-size: 13px;
    }
`;

/** Sin sesión el pokédex se ve completo, pero no hay dónde guardar el progreso. */
const SignInLink = styled(Link)`
    color: ${design.accentText};
    font-weight: 800;
    text-decoration: underline;
`;

const HeaderRight = styled.div`
    display: flex;
    align-items: center;
    gap: 18px;
    flex: 0 0 auto;

    ${mobile} {
        width: 100%;
        justify-content: space-between;
        gap: 12px;
    }
`;

const Counter = styled.div`
    display: flex;
    align-items: center;
    gap: 12px;
    padding-left: 18px;
    border-left: 1px solid ${design.border};

    ${mobile} {
        padding-left: 0;
        border-left: none;
    }
`;

const CounterText = styled.div`
    text-align: right;
    line-height: 1.05;
`;

const CounterValue = styled.div`
    font-size: 22px;
    font-weight: 800;
    color: ${design.text};
    font-variant-numeric: tabular-nums;

    ${mobile} {
        font-size: 19px;
    }
`;

const CounterTotal = styled.span`
    font-size: 13px;
    font-weight: 700;
    color: ${design.textFaint};
`;

const CounterLabel = styled.div`
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.06em;
    color: ${design.textFaint};
    text-transform: uppercase;
`;

const Toolbar = styled.div`
    padding: 18px 32px 16px;
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;

    ${mobile} {
        padding: 12px 16px;
        gap: 8px;
    }
`;

const SearchRow = styled.div`
    display: contents;

    /* En mobile el buscador y el segmentado comparten una fila propia. */
    ${mobile} {
        display: flex;
        width: 100%;
        gap: 8px;
        align-items: center;
    }
`;

const Search = styled.div`
    width: 280px;
    height: 40px;
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 0 13px;
    background: ${design.inputBg};
    border-radius: 11px;

    ${mobile} {
        width: auto;
        flex: 1;
        min-width: 0;
        height: 38px;
        padding: 0 12px;
    }
`;

const SearchInput = styled.input`
    flex: 1;
    border: none;
    outline: none;
    background: none;
    font-family: inherit;
    font-size: 14px;
    font-weight: 600;
    color: ${design.text};
    min-width: 0;
`;

const Segmented = styled.div`
    display: flex;
    padding: 3px;
    background: ${design.inputBg};
    border-radius: 11px;
    height: 40px;
    flex: 0 0 auto;

    ${mobile} {
        height: 38px;
    }
`;

const Tab = styled.button<{ $active: boolean }>`
    padding: 0 15px;
    border: none;
    border-radius: 9px;
    cursor: pointer;
    font-family: inherit;
    font-size: 13px;
    font-weight: 800;
    white-space: nowrap;
    background: ${({$active}) => ($active ? design.white : 'transparent')};
    color: ${({$active}) => ($active ? design.text : design.textMuted)};
    box-shadow: ${({$active}) => ($active ? '0 1px 3px rgba(22,24,26,.12)' : 'none')};

    ${mobile} {
        padding: 0 12px;
    }
`;

const Divider = styled.span`
    width: 1px;
    height: 26px;
    background: ${design.border};
    margin: 0 4px;

    ${mobile} {
        display: none;
    }
`;

/** En mobile los chips van en una tira horizontal en vez de envolverse. */
const Chips = styled.div`
    display: contents;

    ${mobile} {
        display: flex;
        width: 100%;
        gap: 7px;
        overflow-x: auto;
        padding-bottom: 2px;
        scrollbar-width: none;

        &::-webkit-scrollbar {
            display: none;
        }
    }
`;

const Chip = styled.button<{ $active: boolean }>`
    flex: 0 0 auto;
    padding: 7px 13px;
    border-radius: 999px;
    cursor: pointer;
    font-family: inherit;
    font-size: 12px;
    font-weight: 800;
    white-space: nowrap;
    border: 1px solid ${({$active}) => ($active ? design.text : design.borderControl)};
    background: ${({$active}) => ($active ? design.text : design.white)};
    color: ${({$active}) => ($active ? design.white : design.textBody)};
`;

const GroupButton = styled.button<{ $active: boolean }>`
    display: flex;
    align-items: center;
    gap: 7px;
    margin-left: auto;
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

// `flex: 1` + `stretch`: la columna de zonas llega hasta abajo aunque el listado
// sea corto, en vez de cortarse donde termina su último item.
const Body = styled.div`
    flex: 1;
    display: flex;
    align-items: stretch;

    ${mobile} {
        flex-direction: column;
        align-items: stretch;
    }
`;

const Main = styled.div`
    flex: 1;
    min-width: 0;
    padding: 24px 32px 40px;

    ${mobile} {
        padding: 14px 14px 88px;
    }
`;

// El artboard trae 2 columnas a 1180px; con auto-fill la grilla suma columnas
// en pantallas grandes en vez de estirar dos tarjetas gigantes.
const CardGrid = styled.div`
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(420px, 1fr));
    gap: 14px;
    align-items: start;

    ${mobile} {
        grid-template-columns: minmax(0, 1fr);
        gap: 10px;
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

const Empty = styled.div`
    padding: 64px 24px;
    text-align: center;
    color: ${design.textFaint};

    ${mobile} {
        padding: 48px 16px;
    }
`;

const EmptyTitle = styled.div`
    font-size: 16px;
    font-weight: 800;
    color: ${design.text};
`;

const EmptyText = styled.div`
    font-size: 13px;
    font-weight: 600;
    margin-top: 4px;
`;

const SearchIcon = () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={design.textFaint} strokeWidth="2.4" strokeLinecap="round">
        <circle cx="11" cy="11" r="7"/>
        <path d="M20 20l-4.5-4.5"/>
    </svg>
);

const GroupIcon = () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
        <path d="M4 6h16M4 12h10M4 18h6"/>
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

                {version && (
                    <Toolbar>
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
                        <GroupButton type={'button'} $active={grouped} onClick={() => setGrouped(!grouped)}>
                            <GroupIcon/>
                            {groupLabel}
                        </GroupButton>
                    </Toolbar>
                )}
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
