import {useMemo, useState} from 'react';
import {Link, useNavigate, useParams} from 'react-router-dom';
import {
    AutoGrid,
    Button,
    ChipGroup,
    EmptyState,
    GroupHeader,
    LabeledControl,
    LinkButton,
    PageContainer,
    PageHeaderBar,
    PageHeaderRow,
    PageHeaderTitle,
    ProgressRing,
    SearchField,
    SegmentedControl,
    SkeletonLoader,
    SkeletonSquare,
    Stat,
    Text,
    ToggleChip,
} from '@consus/react-ui';
import {faRightLeft} from '@fortawesome/free-solid-svg-icons';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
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
import {GameSelect} from './components/GameSelect';
import {ZoneNav} from './components/ZoneNav';
import {GameDexCard} from './components/GameDexCard';
import {GameDexCompactRow} from './components/GameDexCompactRow';
import {useLoggedIn} from '../authentication/authentication.hooks';
import {COMPARE_URL, compareUrlFor} from './game.compare';
import styles from './GameDexPage.module.css';

type View = 'list' | 'grouped';

/**
 * El pokédex de un juego, con dónde encontrar cada pokémon.
 *
 * ─── Qué cambió ──────────────────────────────────────────────────────────────
 * Era la última pantalla del proyecto escrita con styled-components y con su
 * propia paleta de hex (`game.design.ts`), copiada del artboard. Eso tenía dos
 * costos que se pagaban todos los días:
 *
 * · Estaba FIJA EN CLARO. Blancos, grises cálidos y naranjas literales: con el
 *   tema oscuro la pantalla quedaba como un recorte blanco dentro de una app
 *   negra. Ahora todo sale de los tokens `--consus-*`.
 * · Reimplementaba media librería. El buscador, el segmentado, los chips de
 *   filtro, el anillo de progreso y el selector de juego eran componentes
 *   propios, cada uno con sus problemas de teclado y de ARIA. Ahora son los de
 *   la librería.
 *
 * Además: la pantalla no usaba el shell de la app (`PageContainer` +
 * `PageHeaderBar`), así que el encabezado no se pegaba al tope ni compartía los
 * márgenes con el resto; y el botón de agrupar estaba duplicado —uno oculto en
 * desktop y otro flotante en mobile— con el mismo estado escrito dos veces.
 */
export const GameDexPage = () => {
    const navigate = useNavigate();
    const {version = ''} = useParams<{version: string}>();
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
    const [view, setView] = useState<View>('list');

    const patch = (change: Partial<DexFilters>) => setFilters((current) => ({...current, ...change}));

    const selectedGame = games.find((game) => game.key === version);
    const caughtCount = entries.filter((entry) => entry.caught).length;

    const zones = useMemo(() => zoneProgress(entries), [entries]);
    const visible = useMemo(() => applyFilters(entries, filters), [entries, filters]);
    const groups = useMemo(() => (view === 'grouped' ? groupByLocation(visible) : []), [view, visible]);

    const hasDex = !!version && entries.length > 0;
    /* El comparador arranca con el juego que se está viendo ya elegido. */
    const compareUrl = version ? compareUrlFor([version]) : COMPARE_URL;

    return (
        <PageContainer rhythm={'none'} className={styles.page}>
            <PageHeaderBar>
                <PageHeaderRow align={'end'}>
                    <PageHeaderTitle title={'Pokédex por juego'}
                                     subtitle={isLoggedIn
                                         ? 'Elegí un juego y marcá los que vas consiguiendo'
                                         : 'Elegí un juego para ver dónde encontrar cada pokémon'}/>

                    <div className={styles.headerActions}>
                        <GameSelect games={games}
                                    selected={selectedGame}
                                    onSelect={(game) => navigate(`/juegos/${game.key}`)}/>

                        {hasDex && (
                            <div className={styles.counter}>
                                {/* Sin sesión no hay capturados: el contador pasa a
                                    ser el tamaño de la pokédex. */}
                                <Stat label={selectedGame?.pokedexName ?? 'Pokédex'}
                                      value={isLoggedIn ? `${caughtCount}/${entries.length}` : entries.length}/>
                                {isLoggedIn && (
                                    <ProgressRing value={caughtCount}
                                                  max={entries.length}
                                                  size={'sm'}
                                                  label={'Progreso del pokédex'}/>
                                )}
                            </div>
                        )}
                    </div>
                </PageHeaderRow>

                {!isLoggedIn && (
                    <PageHeaderRow>
                        <Text size={'xs'} color={'muted'}>
                            <Link className={styles.signIn} to={'/ingresar'}>Ingresá</Link> para ir marcando los que
                            conseguís.
                        </Text>
                    </PageHeaderRow>
                )}

                {!!version && (
                    <PageHeaderRow>
                        <div className={styles.filters}>
                            <SearchField value={filters.query}
                                         onChange={(query) => patch({query})}
                                         placeholder={'Nombre o número'}
                                         width={220}/>

                            {/* "Faltantes" filtra por progreso, así que sólo tiene
                                sentido con sesión. */}
                            {isLoggedIn && (
                                <SegmentedControl label={'Qué pokémon mostrar'}
                                                  size={'sm'}
                                                  value={filters.onlyMissing ? 'missing' : 'all'}
                                                  onChange={(next) => patch({onlyMissing: next === 'missing'})}
                                                  options={[
                                                      {value: 'all', label: 'Todos'},
                                                      {value: 'missing', label: 'Faltantes'},
                                                  ]}/>
                            )}
                        </div>

                        <div className={styles.viewControls}>
                            <LabeledControl label={'Vista'}>
                                <SegmentedControl label={'Cómo se ordenan las entradas'}
                                                  size={'sm'}
                                                  value={view}
                                                  onChange={setView}
                                                  options={[
                                                      {value: 'list', label: 'Lista'},
                                                      {value: 'grouped', label: 'Por ubicación'},
                                                  ]}/>
                            </LabeledControl>

                            <LinkButton to={compareUrl}
                                        variant={'outline'}
                                        intent={'neutral'}
                                        size={'sm'}
                                        iconStart={<FontAwesomeIcon icon={faRightLeft}/>}>
                                Comparar juegos
                            </LinkButton>
                        </div>
                    </PageHeaderRow>
                )}

                {!!version && (
                    <PageHeaderRow>
                        <LabeledControl label={'Cómo se consigue'}>
                            <ChipGroup label={'Filtros de método y condición'} scrollOnMobile={true}>
                                {METHOD_FILTER_NAMES.map((method) => (
                                    <ToggleChip key={method}
                                                label={method}
                                                selected={filters.method === method}
                                                onClick={() => patch({method: filters.method === method ? null : method})}/>
                                ))}
                                {CONDITION_FILTER_NAMES.map((condition) => (
                                    <ToggleChip key={condition}
                                                label={condition}
                                                selected={filters.condition === condition}
                                                onClick={() => patch({condition: filters.condition === condition ? null : condition})}/>
                                ))}
                            </ChipGroup>
                        </LabeledControl>
                    </PageHeaderRow>
                )}
            </PageHeaderBar>

            <div className={styles.body}>
                {hasDex && (
                    <ZoneNav zones={zones}
                             selected={filters.zone}
                             showProgress={isLoggedIn}
                             onSelect={(zone) => patch({zone})}/>
                )}

                <main className={styles.main}>
                    {!version ? (
                        <EmptyState title={'Elegí un juego'}
                                    description={'Seleccioná uno arriba para ver su pokédex.'}
                                    headingLevel={2}/>
                    ) : (
                        <SkeletonLoader loading={loadingDex} skeleton={<DexSkeleton/>}>
                            {visible.length === 0 ? (
                                <EmptyState title={'Sin resultados'}
                                            description={'Probá quitando un filtro.'}
                                            variant={'plain'}
                                            headingLevel={2}
                                            action={<Button variant={'outline'}
                                                            onClick={() => setFilters({
                                                                query: '',
                                                                onlyMissing: false,
                                                                zone: ALL_ZONES,
                                                                method: null,
                                                                condition: null,
                                                            })}>
                                                Quitar los filtros
                                            </Button>}/>
                            ) : view === 'list' ? (
                                <AutoGrid minItemWidth={340} gap={'md'}>
                                    {visible.map((entry) => (
                                        <GameDexCard key={entry.pokemonId}
                                                     entry={entry}
                                                     gameName={selectedGame?.name}
                                                     canTrack={isLoggedIn}
                                                     onToggle={setCaught}/>
                                    ))}
                                </AutoGrid>
                            ) : (
                                <div className={styles.groups}>
                                    {groups.map((group) => (
                                        <section className={styles.group} key={group.place}>
                                            <GroupHeader title={group.place}
                                                         count={`${group.entries.length} pokémon`}
                                                         headingLevel={2}/>
                                            <AutoGrid minItemWidth={260} gap={'sm'}>
                                                {group.entries.map((entry) => (
                                                    <GameDexCompactRow key={entry.pokemonId}
                                                                       entry={entry}
                                                                       canTrack={isLoggedIn}
                                                                       onToggle={setCaught}/>
                                                ))}
                                            </AutoGrid>
                                        </section>
                                    ))}
                                </div>
                            )}
                        </SkeletonLoader>
                    )}
                </main>
            </div>
        </PageContainer>
    );
};

/** Ocupa la misma grilla y el mismo alto que las tarjetas reales. */
const DexSkeleton = () => (
    <AutoGrid minItemWidth={340} gap={'md'}>
        {Array.from({length: 8}).map((_, index) => (
            <SkeletonSquare key={index} height={'170px !important'}/>
        ))}
    </AutoGrid>
);
