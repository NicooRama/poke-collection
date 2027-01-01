import {useEffect, useMemo, useState} from 'react';
import {
    Button,
    Checkbox,
    ChipGroup,
    EmptyState,
    PageContainer,
    PageHeaderBar,
    PageHeaderRow,
    PageHeaderTitle,
    SearchField,
    SegmentedControl,
    SkeletonLoader,
    ToggleChip,
} from '@consus/react-ui';
import {useInView} from 'react-intersection-observer';
import {toast} from 'react-toastify';
import {useIsAdmin} from '../../authentication/role/role.hooks';
import {useGoCatalog, useGoStates, useSyncGoCatalog, useUpdateGoSlot} from './goCollection.hooks';
import {GoBackground, GoPokemon, GoSlotChange, GoSlotStatus} from './goCollection.interface';
import {
    allSlots,
    buildCatalogIndex,
    displayName,
    GoCell,
    GoSlotDef,
    GoViewMode,
    nextStatus,
    backgroundStyle,
    slotId,
    slotsForView,
    slotStatus,
    VIEW_MODES,
} from './goCollection.slots';
import {sortByFamily} from './goCollection.family';
import {countFilters, GoFilters, matchesFilters, NO_FILTERS} from './goCollection.filters';
import {GoPokemonCard, GoProgress} from './components/GoPokemonCard';
import {GoSlotTile} from './components/GoSlotTile';
import {GoPokemonDrawer} from './components/GoPokemonDrawer';
import {GoBackgroundDrawer, GoBackgroundProgress} from './components/GoBackgroundDrawer';
import {GoFiltersDrawer} from './components/GoFiltersDrawer';
import styles from './GoCollectionPage.module.css';

type StatusFilter = 'any' | 'missing' | 'owned' | 'transfer';

const STATUS_FILTERS: { value: StatusFilter, label: string }[] = [
    {value: 'any', label: 'Todos'},
    {value: 'missing', label: 'Me faltan'},
    {value: 'owned', label: 'Los tengo'},
    {value: 'transfer', label: 'En camino'},
];

/** ♂/♀ al lado del nombre en la grilla, para las especies con hembra distinta. */
const genderMark = (slot: GoSlotDef) => slot.female ? ' ♀' : slot.label.endsWith('♂') ? ' ♂' : '';

type CardSize = 'sm' | 'md' | 'lg';

const CARD_SIZES: { value: CardSize, label: string }[] = [
    {value: 'sm', label: 'Chicas'},
    {value: 'md', label: 'Medianas'},
    {value: 'lg', label: 'Grandes'},
];

/* Se recuerda entre visitas: es una preferencia de cómo mirar la grilla. */
const CARD_SIZE_KEY = 'go-collection-card-size';
const storedCardSize = (): CardSize => {
    const stored = localStorage.getItem(CARD_SIZE_KEY);
    return CARD_SIZES.some(size => size.value === stored) ? stored as CardSize : 'sm';
};

const NO_BACKGROUND = {key: '', name: 'Sin filtro de fondo'} as GoBackground;
const PAGE = 120;

const normalize = (text: string) => text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/**
 * La colección de Pokémon GO: todas las variantes de cada pokémon.
 *
 * El catálogo es uno solo (lo arma la sincronización de los lunes) y llega
 * entero: la búsqueda, los filtros y los contadores se resuelven en memoria.
 * Por usuario solo viajan los estados de las casillas marcadas.
 *
 * - "Todas": una tarjeta por pokémon con su progreso; tocarla abre el detalle.
 * - Una variante ("100%", "Shiny"...): una tarjeta por casilla, y tocarla la
 *   abre el detalle; el click derecho la marca directo.
 * - Las especies con hembra distinta (Venusaur, Pikachu...) son una sola
 *   tarjeta: sus casillas ♀ guardan el estado en `<KEY>_FEMALE`.
 * - Con un fondo elegido, la grilla son las casillas de ese fondo.
 */
export const GoCollectionPage = () => {
    const [catalog, loadingCatalog] = useGoCatalog();
    const [states, loadingStates] = useGoStates();
    const updateSlot = useUpdateGoSlot();
    const [isAdmin] = useIsAdmin();
    const [sync, syncing] = useSyncGoCatalog();

    const [search, setSearch] = useState('');
    const [withEvolutions, setWithEvolutions] = useState(false);
    const [view, setView] = useState<GoViewMode>('all');
    const [statusFilter, setStatusFilter] = useState<StatusFilter>('any');
    const [background, setBackground] = useState<GoBackground>(NO_BACKGROUND);
    const [backgroundShiny, setBackgroundShiny] = useState<'normal' | 'shiny'>('normal');
    const [openKey, setOpenKey] = useState<string>();
    const [backgroundsOpen, setBackgroundsOpen] = useState(false);
    const [filters, setFilters] = useState<GoFilters>(NO_FILTERS);
    const [filtersOpen, setFiltersOpen] = useState(false);
    const [limit, setLimit] = useState(PAGE);
    const [cardSize, setCardSize] = useState<CardSize>(storedCardSize);
    useEffect(() => localStorage.setItem(CARD_SIZE_KEY, cardSize), [cardSize]);
    const {ref: loadMoreRef, inView} = useInView();

    const allPokemons = catalog?.pokemons || [];
    const index = useMemo(() => buildCatalogIndex(allPokemons, catalog?.costumes || [], catalog?.backgrounds || []), [catalog]);
    /* La hembra no es tarjeta propia: sus casillas van en la del macho. */
    const pokemons = useMemo(() => allPokemons.filter(pokemon => pokemon.kind !== 'female'), [allPokemons]);
    const pokemonsByFamily = useMemo(() => sortByFamily(pokemons), [pokemons]);
    const pokemonByKey = useMemo(() => new Map(allPokemons.map(pokemon => [pokemon.key, pokemon])), [allPokemons]);

    /* Cuántos pokémon de cada fondo tengo, para mostrarlo en el panel de fondos. */
    const backgroundProgress = useMemo(() => {
        const result: Record<string, GoBackgroundProgress> = {};
        (catalog?.backgrounds || []).forEach(item => result[item.key] = {total: 0, owned: 0});
        /* Del índice y no de `eligible`: ahí la hembra también tiene los fondos del macho. */
        Object.entries(index.backgroundsByPokemon).forEach(([pokemonKey, items]) => {
            if (!pokemonByKey.has(pokemonKey)) return;
            items.forEach(({background: item}) => {
                result[item.key].total++;
                if (states[pokemonKey]?.[`bg:${item.key}`] === 'owned') result[item.key].owned++;
            });
        });
        return result;
    }, [catalog, index, pokemonByKey, states]);

    const statusOf = (slot: GoSlotDef): GoSlotStatus | undefined => slotStatus(states, slot);

    const progressOf = (pokemon: GoPokemon): GoProgress => {
        const slots = allSlots(pokemon, index);
        return {
            total: slots.length,
            owned: slots.filter(slot => statusOf(slot) === 'owned').length,
            transfer: slots.filter(slot => statusOf(slot) === 'transfer').length,
        };
    };

    /* Varios términos separados por coma ("pikachu,9,weedle"): número exacto o
       parte del nombre. Con "Buscar evoluciones" suma la línea evolutiva entera. */
    const terms = useMemo(() => search.split(',').map(term => normalize(term.trim())).filter(Boolean), [search]);
    const matchesSearch = useMemo(() => {
        if (!terms.length) return () => true;
        const matchesTerm = (pokemon: GoPokemon, term: string) => String(pokemon.dexNr) === term.replace(/^#0*/, '')
            || normalize(pokemon.name).includes(term)
            || normalize(pokemon.nameEs || '').includes(term);
        const matches = (pokemon: GoPokemon) => terms.some(term => matchesTerm(pokemon, term));
        if (!withEvolutions) return matches;
        /* Sin `familyId` (catálogo sin resincronizar) queda solo la especie. */
        const families = new Set<number>();
        const dexNrs = new Set<number>();
        pokemons.filter(matches).forEach(pokemon => {
            if (pokemon.familyId) families.add(pokemon.familyId);
            dexNrs.add(pokemon.dexNr);
        });
        return (pokemon: GoPokemon) => dexNrs.has(pokemon.dexNr) || (!!pokemon.familyId && families.has(pokemon.familyId));
    }, [terms, withEvolutions, pokemons]);

    /* Las tarjetas de la vista actual, antes de filtrar por estado. */
    const cells: GoCell[] = useMemo(() => {
        /* Con "Buscar evoluciones" cada línea va junta (Pichu, Pikachu, Raichu) en vez de por pokédex. */
        const candidates = (withEvolutions ? pokemonsByFamily : pokemons).filter(pokemon => matchesFilters(pokemon, filters));
        const visible = candidates.filter(matchesSearch);
        if (background.key) {
            const shiny = backgroundShiny === 'shiny';
            const slotKey = `bg:${background.key}${shiny ? ':shiny' : ''}`;
            /* Puede haber dos: la del macho y la de la hembra. */
            return visible.flatMap(pokemon => allSlots(pokemon, index)
                .filter(item => item.slot === slotKey)
                .map(slot => ({id: slotId(slot), pokemon, slot})));
        }
        if (view === 'all') return visible.map(pokemon => ({id: pokemon.key, pokemon}));
        /* En las vistas de disfraces la búsqueda también va por el nombre del
           disfraz ("visor", "world championships"), de cualquier pokémon. */
        if (view.startsWith('costume') && terms.length) {
            const matchesCostume = (label: string) => terms.some(term => normalize(label).includes(term));
            return candidates.flatMap(pokemon => {
                const whole = matchesSearch(pokemon);
                return slotsForView(pokemon, view, index)
                    .filter(slot => whole || matchesCostume(slot.label))
                    .map(slot => ({id: slotId(slot), pokemon, slot}));
            });
        }
        return visible.flatMap(pokemon => slotsForView(pokemon, view, index)
            .map(slot => ({id: slotId(slot), pokemon, slot})));
    }, [pokemons, pokemonsByFamily, withEvolutions, filters, matchesSearch, terms, background, backgroundShiny, view, index]);

    const cellStatus = (cell: GoCell): StatusFilter => {
        if (cell.slot) return statusOf(cell.slot) || 'missing';
        const {owned, transfer, total} = progressOf(cell.pokemon);
        if (total && owned === total) return 'owned';
        return transfer ? 'transfer' : 'missing';
    };

    const filtered = statusFilter === 'any' ? cells : cells.filter(cell => {
        const status = cellStatus(cell);
        if (statusFilter === 'transfer' && !cell.slot) return progressOf(cell.pokemon).transfer > 0;
        return status === statusFilter;
    });

    /* El contador del encabezado: casillas de la vista actual. */
    const counter = useMemo(() => {
        let owned = 0, transfer = 0, total = 0;
        cells.forEach(cell => {
            if (cell.slot) {
                total++;
                const status = statusOf(cell.slot);
                if (status === 'owned') owned++;
                if (status === 'transfer') transfer++;
            } else {
                const progress = progressOf(cell.pokemon);
                owned += progress.owned;
                transfer += progress.transfer;
                total += progress.total;
            }
        });
        return {owned, transfer, total};
    }, [cells, states]);

    /* La búsqueda para pegar en GO: los números de pokédex de lo que se ve
       ("3,6,9,15"). GO no distingue formas, género ni fondos: es por especie. */
    const dexNumbers = [...new Set(filtered.map(cell => cell.pokemon.dexNr))].sort((a, b) => a - b);
    /* Filtrando por fondo, GO necesita `&background` para traer solo los que lo tienen. */
    /* Y en la vista de disfraces, `&costume` para que traiga solo los disfrazados. */
    const searchSuffix = background.key ? '&background' : view.startsWith('costume') ? '&costume' : '';
    const searchString = `${dexNumbers.join(',')}${searchSuffix}`;
    const copySearch = () => navigator.clipboard.writeText(searchString)
        .then(() => toast.success(`Búsqueda copiada: ${dexNumbers.length} pokémon`))
        .catch(() => toast.error('No se pudo copiar la búsqueda'));

    /* Al cambiar de vista vuelve a la primera tanda. */
    useEffect(() => setLimit(PAGE), [search, withEvolutions, view, statusFilter, background, backgroundShiny, filters]);
    useEffect(() => {
        if (inView && limit < filtered.length) setLimit(limit + PAGE);
    }, [inView, limit, filtered.length]);

    const change = (pokemonKey: string, slot: string, status: GoSlotChange) => updateSlot({pokemonKey, slot, status});

    const clearAll = () => {
        setSearch('');
        setView('all');
        setStatusFilter('any');
        setBackground(NO_BACKGROUND);
        setFilters(NO_FILTERS);
    };

    const filterCount = countFilters(filters);
    const hasFilters = !!search || view !== 'all' || statusFilter !== 'any' || !!background.key || filterCount > 0;
    const loading = loadingCatalog || loadingStates;
    const lastSync = catalog?.lastSync;
    const percent = counter.total ? Math.round((counter.owned / counter.total) * 100) : 0;

    return (
        <PageContainer rhythm={'none'} className={styles.page}>
            <PageHeaderBar>
                <PageHeaderRow align={'end'}>
                    <PageHeaderTitle title={'Colección Pokémon GO'}
                                     subtitle={loading
                                         ? 'Cargando…'
                                         : `${counter.owned} de ${counter.total} (${percent}%)${counter.transfer ? ` · ${counter.transfer} en camino` : ''}`}/>
                    <div className={styles.headerActions}>
                        <SearchField value={search}
                                     onChange={setSearch}
                                     placeholder={view.startsWith('costume') ? 'Pokémon o disfraz: pikachu,visor' : 'Nombres o números: pikachu,9,50'}
                                     width={260}/>
                        <Checkbox checked={withEvolutions} onChange={setWithEvolutions}>
                            Buscar evoluciones
                        </Checkbox>
                        {isAdmin && (
                            <Button variant={'outline'}
                                    className={styles.syncButton}
                                    onClick={() => sync()}
                                    disabled={syncing || lastSync?.status === 'running'}
                                    title={lastSync ? `Última: ${new Date(lastSync.finishedAt || lastSync.startedAt).toLocaleString()} (${lastSync.status})` : 'Nunca se sincronizó'}>
                                {lastSync?.status === 'running' ? 'Sincronizando…' : 'Sincronizar catálogo'}
                            </Button>
                        )}
                    </div>
                </PageHeaderRow>

                {!background.key && (
                    <PageHeaderRow>
                        <ChipGroup label={'Ver'} scrollOnMobile className={styles.viewChips}>
                            {VIEW_MODES.map(mode => (
                                <ToggleChip key={mode.value}
                                            label={mode.label}
                                            selected={view === mode.value}
                                            onClick={() => setView(mode.value)}/>
                            ))}
                        </ChipGroup>
                    </PageHeaderRow>
                )}

                <PageHeaderRow>
                    <div className={styles.filters}>
                        <SegmentedControl label={'Estado'}
                                          options={STATUS_FILTERS}
                                          value={statusFilter}
                                          onChange={setStatusFilter}
                                          size={'sm'}/>
                        <div className={styles.backgroundFilter}>
                            <button type={'button'}
                                    className={styles.backgroundButton}
                                    data-active={!!background.key}
                                    onClick={() => setBackgroundsOpen(true)}>
                                {background.key && background.image && (
                                    <span className={styles.backgroundThumb} style={backgroundStyle(background, 40 / 24)}/>
                                )}
                                <span>{background.key ? background.name : 'Filtrar por fondo'}</span>
                                <span aria-hidden className={styles.backgroundChevron}>›</span>
                            </button>
                            {background.key && (
                                <button type={'button'}
                                        className={styles.backgroundClear}
                                        onClick={() => setBackground(NO_BACKGROUND)}
                                        aria-label={'Quitar filtro de fondo'}>
                                    ×
                                </button>
                            )}
                        </div>
                        {background.key && (
                            <SegmentedControl label={'Variante del fondo'}
                                              options={[{value: 'normal', label: 'Normal'}, {value: 'shiny', label: 'Shiny'}]}
                                              value={backgroundShiny}
                                              onChange={setBackgroundShiny}
                                              size={'sm'}/>
                        )}
                        <div className={styles.backgroundFilter}>
                            <button type={'button'}
                                    className={styles.backgroundButton}
                                    data-active={filterCount > 0}
                                    onClick={() => setFiltersOpen(true)}>
                                <span>{filterCount ? `Más filtros (${filterCount})` : 'Más filtros'}</span>
                                <span aria-hidden className={styles.backgroundChevron}>›</span>
                            </button>
                            {filterCount > 0 && (
                                <button type={'button'}
                                        className={styles.backgroundClear}
                                        onClick={() => setFilters(NO_FILTERS)}
                                        aria-label={'Quitar los filtros de tipo, rareza y región'}>
                                    ×
                                </button>
                            )}
                        </div>
                        <SegmentedControl label={'Tamaño'}
                                          options={CARD_SIZES}
                                          value={cardSize}
                                          onChange={setCardSize}
                                          size={'sm'}
                                          className={styles.sizeControl}/>
                        <Button variant={'outline'}
                                size={'sm'}
                                className={styles.copyButton}
                                onClick={copySearch}
                                disabled={loading || !dexNumbers.length}
                                title={`Copia "${dexNumbers.slice(0, 6).join(',')}${dexNumbers.length > 6 ? ',…' : ''}${searchSuffix}" para pegar en el buscador de Pokémon GO`}>
                            Copiar búsqueda para GO
                        </Button>
                    </div>
                </PageHeaderRow>
            </PageHeaderBar>

            <div className={styles.body}>
                {background.key && (
                    <div className={styles.banner}>
                        {background.image && (
                            <>
                                <span className={styles.bannerBackdrop}
                                      style={backgroundStyle(background, 8)}
                                      aria-hidden/>
                                <span className={styles.bannerImage}
                                      style={backgroundStyle(background)}
                                      aria-hidden/>
                            </>
                        )}
                        <div className={styles.bannerText}>
                            <strong className={styles.bannerTitle}>{background.name}</strong>
                            {background.source && <span>{background.source}</span>}
                            {background.period && <span>{background.period}</span>}
                        </div>
                    </div>
                )}

                <SkeletonLoader loading={loading} skeleton={<div className={styles.skeleton}>Cargando catálogo…</div>}>
                    {!pokemons.length ? (
                        <EmptyState title={'El catálogo está vacío'}
                                    description={isAdmin
                                        ? 'Sincronizá el catálogo para cargar los pokémon de GO.'
                                        : 'Todavía no se cargó el catálogo de GO.'}
                                    headingLevel={2}/>
                    ) : !filtered.length ? (
                        <EmptyState title={'Ninguna casilla coincide'}
                                    description={'Probá quitando alguno de los filtros.'}
                                    headingLevel={2}
                                    action={hasFilters ? <Button variant={'outline'} onClick={clearAll}>Limpiar filtros</Button> : undefined}/>
                    ) : (
                        <div className={styles.grid} data-size={cardSize}>
                            {filtered.slice(0, limit).map(cell => cell.slot ? (
                                <GoSlotTile key={cell.id}
                                            slot={cell.slot}
                                            label={`${displayName(cell.pokemon)}${genderMark(cell.slot)}`}
                                            sublabel={(view.startsWith('mega') || view.startsWith('costume')) && !background.key ? cell.slot.label : undefined}
                                            dexNr={cell.pokemon.dexNr}
                                            status={statusOf(cell.slot)}
                                            onToggle={() => change(cell.slot!.pokemonKey, cell.slot!.slot, nextStatus(statusOf(cell.slot!)))}
                                            onOpen={() => setOpenKey(cell.pokemon.key)}/>
                            ) : (
                                <GoPokemonCard key={cell.id}
                                               pokemon={cell.pokemon}
                                               progress={progressOf(cell.pokemon)}
                                               onOpen={() => setOpenKey(cell.pokemon.key)}/>
                            ))}
                        </div>
                    )}
                </SkeletonLoader>
                <div ref={loadMoreRef}/>
            </div>

            <GoBackgroundDrawer open={backgroundsOpen}
                                onClose={() => setBackgroundsOpen(false)}
                                backgrounds={catalog?.backgrounds || []}
                                selectedKey={background.key || undefined}
                                progress={backgroundProgress}
                                onSelect={(item) => setBackground(item || NO_BACKGROUND)}/>

            <GoFiltersDrawer open={filtersOpen}
                             onClose={() => setFiltersOpen(false)}
                             filters={filters}
                             onChange={setFilters}
                             resultCount={filtered.length}/>

            <GoPokemonDrawer pokemon={openKey ? pokemonByKey.get(openKey) : undefined}
                             index={index}
                             states={states}
                             onClose={() => setOpenKey(undefined)}
                             onChange={change}/>
        </PageContainer>
    );
};
