import {useMemo, useState} from 'react';
import {useSearchParams} from 'react-router-dom';
import {
    AutoGrid,
    Button,
    Card,
    ChipGroup,
    EmptyState,
    IconButton,
    LabeledControl,
    LinkButton,
    PageContainer,
    PageHeaderBar,
    PageHeaderRow,
    PageHeaderTitle,
    SearchField,
    SegmentedControl,
    SkeletonLoader,
    SkeletonSquare,
    Stat,
    Text,
    ToggleChip,
} from '@consus/react-ui';
import {faArrowLeft, faXmark} from '@fortawesome/free-solid-svg-icons';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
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
import {GameSelect} from './components/GameSelect';
import {GameCompareCard} from './components/GameCompareCard';
import styles from './GameComparePage.module.css';

const emptyFilters: ComparisonFilters = {query: '', mode: 'diff', onlyIn: null};

/**
 * Qué pokémon están en un juego y faltan en otro.
 *
 * ─── Qué cambió ──────────────────────────────────────────────────────────────
 * · Sale de styled-components y de la paleta fija en hex, igual que el pokédex
 *   por juego: la pantalla ya no queda blanca dentro de una app en tema oscuro.
 * · Usa el shell de la app. Antes tenía su propio `Page`/`Header`/`Body`, así
 *   que ni se pegaba al tope ni compartía los márgenes con el resto.
 * · El buscador, el segmentado de modo y los chips de "sólo en X" son los de la
 *   librería. Los tres eran componentes propios sin teclado ni ARIA.
 * · Los slots de juego ya no llevan una × colgada del `<button>` del selector
 *   —un elemento con `role="button"` adentro de otro botón, que no es HTML
 *   válido y no se alcanza con el teclado—: quitar un juego es su propio
 *   `IconButton` al lado.
 * · El resumen por juego es una `Card` con `Stat` en vez de tres `span` con
 *   tamaños escritos a mano.
 */
export const GameComparePage = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const [games] = useGames();

    const selectedKeys = parseComparedVersions(searchParams.get(COMPARE_PARAM), MAX_COMPARED_GAMES);
    const [comparison, loading] = useGameComparison(selectedKeys);

    const [filters, setFilters] = useState<ComparisonFilters>(emptyFilters);
    const patch = (change: Partial<ComparisonFilters>) => setFilters((current) => ({...current, ...change}));

    /*
     * Los dos slots obligatorios están siempre a la vista, y aparece uno más
     * cuando ya se eligieron los anteriores: así se agrega el tercero sin que
     * quede un selector vacío colgando cuando ya están los tres.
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
    /* El link de vuelta al pokédex apunta al primer juego comparado. */
    const backUrl = selectedKeys.length ? `/juegos/${selectedKeys[0]}` : '/juegos';

    return (
        <PageContainer rhythm={'none'} className={styles.page}>
            <PageHeaderBar>
                <PageHeaderRow align={'end'}>
                    <PageHeaderTitle title={'Comparar juegos'}
                                     subtitle={'Qué pokémon están en uno y faltan en otro'}/>

                    <div className={styles.headerActions}>
                        <LinkButton to={backUrl}
                                    variant={'outline'}
                                    intent={'neutral'}
                                    size={'sm'}
                                    iconStart={<FontAwesomeIcon icon={faArrowLeft}/>}>
                            Ver pokédex
                        </LinkButton>

                        {ready && (
                            <div className={styles.counter}>
                                <Stat label={'Diferencias'} value={`${differenceCount}/${entries.length}`}/>
                            </div>
                        )}
                    </div>
                </PageHeaderRow>

                <PageHeaderRow>
                    <LabeledControl label={'Juegos a comparar'} direction={'column'} className={styles.slotsField}>
                        <div className={styles.slots}>
                            {Array.from({length: slots}, (_slot, index) => {
                                const key = selectedKeys[index];
                                const selected = games.find((game) => game.key === key);
                                /* Cada selector ofrece sólo los juegos que no
                                   estén ya elegidos en otro slot. */
                                const available = games.filter(
                                    (game) => game.key === key || !selectedKeys.includes(game.key));

                                return (
                                    <div className={styles.slot} key={index}>
                                        {index > 0 && <Text size={'xs'} color={'fade'} className={styles.versus}>vs</Text>}

                                        <GameSelect games={available}
                                                    selected={selected}
                                                    compact={true}
                                                    label={`Juego ${index + 1}`}
                                                    placeholder={index >= MIN_COMPARED_GAMES
                                                        ? 'Agregar un tercero'
                                                        : 'Elegí un juego'}
                                                    onSelect={(game) => pickGame(index, game.key)}/>

                                        {!!key && (
                                            <IconButton icon={faXmark}
                                                        variant={'ghost'}
                                                        intent={'neutral'}
                                                        mini={true}
                                                        className={styles.clear}
                                                        aria-label={`Quitar ${selected?.name ?? 'este juego'} de la comparación`}
                                                        onClick={() => clearGame(index)}/>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </LabeledControl>
                </PageHeaderRow>

                {ready && (
                    <PageHeaderRow>
                        <div className={styles.filters}>
                            <SearchField value={filters.query}
                                         onChange={(query) => patch({query})}
                                         placeholder={'Nombre o número'}
                                         width={220}/>

                            <SegmentedControl label={'Qué pokémon mostrar'}
                                              size={'sm'}
                                              value={filters.mode}
                                              onChange={(mode) => patch({mode})}
                                              options={COMPARISON_MODES.map((mode) => ({
                                                  value: mode.key,
                                                  label: modeLabel(mode.key, versions.length),
                                              }))}/>
                        </div>

                        <LabeledControl label={'Exclusivos'}>
                            <ChipGroup label={'Filtrar por exclusivos de un juego'} scrollOnMobile={true}>
                                {versions.map((game) => (
                                    <ToggleChip key={game.key}
                                                label={`Sólo en ${game.name}`}
                                                selected={filters.onlyIn === game.key}
                                                onClick={() => patch({onlyIn: filters.onlyIn === game.key ? null : game.key})}/>
                                ))}
                            </ChipGroup>
                        </LabeledControl>
                    </PageHeaderRow>
                )}
            </PageHeaderBar>

            <div className={styles.body}>
                {ready && (
                    <div className={styles.summary}>
                        {summary.map(({game, available, exclusive}) => (
                            <Card as={'section'} key={game.key} className={styles.summaryCard}>
                                <Stat label={game.name} value={`${available} de ${entries.length}`}/>
                                <Text size={'xs'} color={'muted'}>conseguibles</Text>
                                <Text size={'xs'} color={'fade'}>
                                    {exclusive === 0
                                        ? 'Sin exclusivos'
                                        : `${exclusive} exclusiv${exclusive === 1 ? 'o' : 'os'}`}
                                </Text>
                            </Card>
                        ))}
                    </div>
                )}

                {selectedKeys.length < MIN_COMPARED_GAMES ? (
                    <EmptyState title={'Elegí dos juegos'}
                                description={'Seleccioná los juegos arriba para ver qué pokémon están en uno y no en el otro.'}
                                headingLevel={2}/>
                ) : (
                    <SkeletonLoader loading={loading} skeleton={<CompareSkeleton/>}>
                        {visible.length === 0 ? (
                            <EmptyState title={'Sin resultados'}
                                        description={filters.mode === 'diff' && !filters.query && !filters.onlyIn
                                            ? 'Estos juegos tienen exactamente los mismos pokémon.'
                                            : 'Probá quitando un filtro.'}
                                        variant={'plain'}
                                        headingLevel={2}
                                        action={<Button variant={'outline'} onClick={() => setFilters(emptyFilters)}>
                                            Quitar los filtros
                                        </Button>}/>
                        ) : (
                            <AutoGrid minItemWidth={300} gap={'md'}>
                                {visible.map((entry) => (
                                    <GameCompareCard key={entry.pokemonId} entry={entry} versions={versions}/>
                                ))}
                            </AutoGrid>
                        )}
                    </SkeletonLoader>
                )}
            </div>
        </PageContainer>
    );
};

/** Ocupa la misma grilla y el mismo alto que las tarjetas reales. */
const CompareSkeleton = () => (
    <AutoGrid minItemWidth={300} gap={'md'}>
        {Array.from({length: 9}).map((_, index) => (
            <SkeletonSquare key={index} height={'140px !important'}/>
        ))}
    </AutoGrid>
);
