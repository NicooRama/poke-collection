import {useEffect, useState} from 'react';
import {
    AutoGrid,
    Button,
    EmptyState,
    PageContainer,
    PageHeaderBar,
    PageHeaderRow,
    PageHeaderTitle,
    SearchField,
    SkeletonLoader,
    useToggle,
} from '@consus/react-ui';
import {useInView} from 'react-intersection-observer';
import {PokemonFigureModal} from './components/PokemonFigureModal';
import {GroupCard} from './components/GroupCard';
import {SummaryHeader} from './components/SummaryHeader';
import {GroupCardSkeleton} from './components/GroupCardSkeleton';
import {HomePageSkeletons} from './components/HomePageSkeletons';
import {FiltersPanel} from './components/FiltersPanel';
import {useProviders} from '../providers/provider.hooks';
import {useInfiniteGroups, useSummary, useUpdatePokemon} from '../groups/group.hooks';
import {Group, PokemonFigure, Status, Variant} from '../groups/group.interface';
import {useQueryFilters} from '../core/hooks/useQueryFilters';
import {useDebounceFilterName} from '../shared/hooks/useDebounceFilterName';
import styles from './components/homePage.module.css';

/** Las claves de query param que maneja esta pantalla. */
const FILTER_KEYS = ['name', 'status', 'original', 'vintage', 'bootleg', 'box'];

/**
 * La pantalla de figuras, agrupadas por familia evolutiva.
 *
 * ─── Qué cambió ──────────────────────────────────────────────────────────────
 * · Tiene encabezado, con el total y cuántas van conseguidas. Antes la pantalla
 *   arrancaba en la tarjeta del resumen sin decir de qué era.
 * · La grilla de familias aprovecha el ancho. Era `grid-template-columns: 1fr`
 *   —una familia por renglón, ocupando todo el ancho para tres miniaturas— y por
 *   eso la página medía 2600px en escritorio y 4200px en un teléfono.
 * · Los filtros subieron al encabezado, que es donde `PageHeaderBar` los deja
 *   pegados arriba mientras se recorre la lista. La barra sticky que había estaba
 *   hecha a mano con `position: sticky` y su propio fondo.
 * · Hay estado vacío. Con filtros que no matcheaban nada, la pantalla quedaba en
 *   blanco abajo del resumen sin decir por qué.
 */
export const HomePage = () => {
    const {items: groups, loading, fetching, hasNextPage, fetchNextPage} = useInfiniteGroups();
    const {ref: loadMoreRef, inView} = useInView();
    const [summary, loadingSummary] = useSummary();

    const [providers] = useProviders();

    const [updatePokemon] = useUpdatePokemon();

    const {params, clearFilters} = useQueryFilters();
    const [search, setSearch] = useState((params.name as string) ?? '');
    useDebounceFilterName(search);

    const [pokemon, setPokemon] = useState<PokemonFigure | undefined>(undefined);
    const [group, setGroup] = useState<Group | undefined>(undefined);

    const [isPokemonModalOpen, {turnOn: turnPokemonModalOn, turnOff: turnPokemonModalOff}]: any = useToggle(false);
    const [isFormView, setIsFormView] = useState(false);

    const hasFilters = FILTER_KEYS.some((key) => params[key]);

    const handleChangeFormView = () => setIsFormView(!isFormView);

    const handleFigureOpen = (figure: PokemonFigure, selectedGroup: Group) => {
        setGroup(selectedGroup);
        setPokemon(figure);
        setIsFormView(false);
        turnPokemonModalOn();
    }

    const changeStatus = async (figure: PokemonFigure, status: Status, selectedGroup: Group) => {
        if (figure.status === status) return;
        setPokemon((prev) => prev && prev.name === figure.name ? {...prev, status} : prev);
        await updatePokemon({
            groupId: selectedGroup._id,
            pokemon: {...figure, status},
            prevPokemonState: figure,
        });
    }

    const changeVariantStatus = async (figure: PokemonFigure, variant: Variant, status: Status, selectedGroup: Group) => {
        if (variant.status === status) return;
        const updatedFigure = {
            ...figure,
            variants: (figure.variants || []).map((current) => current.variantId === variant.variantId ? {...current, status} : current),
        };
        setPokemon((prev) => prev && prev.name === figure.name ? updatedFigure : prev);
        await updatePokemon({
            groupId: selectedGroup._id,
            pokemon: updatedFigure,
            prevPokemonState: figure,
        });
    }

    const handleSavePokemon = async (values: PokemonFigure, selectedGroup = group) => {
        await updatePokemon({
            groupId: selectedGroup?._id,
            pokemon: values,
            prevPokemonState: selectedGroup?.pokemons.find((p: PokemonFigure) => p.name === values.name),
        });
        turnPokemonModalOff();
    }

    const clearAll = () => {
        setSearch('');
        clearFilters(FILTER_KEYS);
    };

    /*
     * ─── Por qué `fetching` está en las dependencias ─────────────────────────
     * Dependiendo sólo de `inView`, el efecto corría cuando el centinela ENTRABA
     * a la vista y nunca más. En una pantalla alta una página no llena el
     * viewport: el centinela seguía visible después de traerla, `inView` seguía
     * en `true` sin cambiar, y la carga se cortaba dejando media pantalla vacía
     * — sin siquiera barra de scroll para forzarla.
     *
     * Con `fetching`, al terminar cada página el efecto se re-evalúa y encadena
     * hasta llenar la pantalla. `hasNextPage` corta el bucle.
     */
    useEffect(() => {
        if (inView && hasNextPage && !fetching) fetchNextPage();
    }, [inView, hasNextPage, fetching]);

    return (
        <PageContainer rhythm={'none'} className={styles.page}>
            <PageHeaderBar>
                <PageHeaderRow align={'end'}>
                    <PageHeaderTitle title={'Pokemones'}
                                     subtitle={loadingSummary
                                         ? 'Cargando…'
                                         : `${summary.total} figuras · ${summary.owned} conseguidas`}/>
                    <SearchField value={search}
                                 onChange={setSearch}
                                 placeholder={'Buscar por nombre…'}
                                 width={240}/>
                </PageHeaderRow>

                <PageHeaderRow>
                    <FiltersPanel summary={summary}/>
                </PageHeaderRow>
            </PageHeaderBar>

            <div className={styles.body}>
                <PokemonFigureModal pokemon={pokemon}
                                    providers={providers}
                                    isOpen={isPokemonModalOpen}
                                    onClose={turnPokemonModalOff}
                                    onFormSubmit={handleSavePokemon}
                                    onStatusChange={(figure, status) => group && changeStatus(figure, status, group)}
                                    onVariantStatusChange={(figure, variant, status) => group && changeVariantStatus(figure, variant, status, group)}
                                    isFormView={isFormView}
                                    onChangeFormView={handleChangeFormView}/>

                <SkeletonLoader loading={loading} skeleton={<HomePageSkeletons/>}>
                    {groups.length === 0 ? (
                        <EmptyState title={hasFilters ? 'Ninguna figura coincide' : 'Todavía no hay figuras'}
                                    description={hasFilters
                                        ? 'Probá quitando alguno de los filtros.'
                                        : 'Cuando se carguen los grupos van a aparecer acá.'}
                                    headingLevel={2}
                                    action={hasFilters
                                        ? <Button variant={'outline'} onClick={clearAll}>Limpiar filtros</Button>
                                        : undefined}/>
                    ) : (
                        <AutoGrid minItemWidth={320} gap={'md'}>
                            {groups.map((currentGroup: Group) => (
                                <GroupCard key={currentGroup._id}
                                           group={currentGroup}
                                           onFigureOpen={handleFigureOpen}
                                           onStatusChange={changeStatus}
                                           onFigureRightClick={(figure, selectedGroup) => changeStatus(figure, 'owned', selectedGroup)}/>
                            ))}
                            {fetching && (
                                <>
                                    <GroupCardSkeleton/>
                                    <GroupCardSkeleton/>
                                    <GroupCardSkeleton/>
                                </>
                            )}
                        </AutoGrid>
                    )}
                </SkeletonLoader>

                <div ref={loadMoreRef}/>
            </div>
        </PageContainer>
    );
};
