import {useEffect, useState} from 'react';
import {useParams} from 'react-router-dom';
import {
    Button,
    LabeledControl,
    PageContainer,
    PageHeaderBar,
    PageHeaderRow,
    PageHeaderTitle,
    SegmentedControl,
    useQueryParams,
    useToggle,
} from '@consus/react-ui';
import {faFilter, faScrewdriverWrench} from '@fortawesome/free-solid-svg-icons';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {useInView} from 'react-intersection-observer';
import {usePokesCollected, useSelectedCollection, useUpdatePokemonCollected} from './collection.hooks';
import {useInfinitePokeChains, useInfinitePokes} from '../pokes/pokemon.hooks';
import {CollectionVariant, Pokemon, PokemonFromCollection, PokemonVariant} from './collection.interface';
import {Status} from '../groups/group.interface';
import {getRightClickStatus} from './collection.utils';
import {PokemonFromCollectionModal} from './components/PokemonFromCollectionModal/PokemonFromCollectionModal';
import {CollectionUtilitiesModal} from './components/CollectionUtilitiesModal/CollectionUtilitiesModal';
import {PokemonCardsSection} from '../pokes/components/PokemonCardsSection/PokemonCardsSection';
import {ViewVariantsPanel} from './components/ViewVariantsPanel/ViewVariantsPanel';
import {VariantSwitch} from './components/VariantSwitch/VariantSwitch';
import {FiltersModal} from './components/FiltersModal/FiltersModal';
import {PokemonFilterName} from '../groups/components/PokemonFilterName';
import {StatusChips} from '../core/components/StatusFilter/StatusChips';
import {useQueryFilters} from '../core/hooks/useQueryFilters';
import {useEvolutionConditions} from '../pokedexs/pokedex.hooks';
import styles from './CollectionDetailsPage.module.css';

type GroupBy = 'evolution' | 'pokedex';
type Density = 'compact' | 'large';

/**
 * El detalle de una colección: la grilla de pokémon que se van marcando.
 *
 * ─── Qué cambió ──────────────────────────────────────────────────────────────
 * · El nombre de la colección es el `<h1>` de la pantalla. Era un `Text` que
 *   decía "Colección de X", con el nombre en semibold — sin encabezado, para un
 *   lector la pantalla no tenía título.
 * · La barra de filtros ya no se pega a mano. Tenía `position: sticky; top: 60px`,
 *   los 60px de la barra superior del sidebar viejo que la v5 de la librería ya
 *   no dibuja: quedaba un hueco muerto arriba. `PageHeaderBar` lo resuelve solo.
 * · Las variantes a marcar se ven en un teléfono. `ViewVariantsPanel` era un
 *   `position: absolute` en `left: -90px` —fuera del ancho de la página— que
 *   además se ocultaba por debajo de 991px: la función no existía en mobile.
 * · Agrupar y densidad son segmentados en vez de un botón que cicla y otro que
 *   cambia de texto. Los dos mostraban el estado ACTUAL en vez de las opciones,
 *   así que para saber qué había del otro lado había que tocarlos.
 */
export const CollectionDetailsPage = () => {
    const {id = ''} = useParams<{id: string}>();
    const {ref: loadMoreRef, inView} = useInView();

    const [pokesCollected] = usePokesCollected(id);
    const [collection] = useSelectedCollection(id);
    const [savePokeCollected] = useUpdatePokemonCollected();
    const [evolutionConditions] = useEvolutionConditions('1');

    const {variant: variantParam, status} = useQueryParams();
    /* La URL puede traer cualquier cosa; sólo `shiny` cambia la vista. */
    const variant: PokemonVariant = variantParam === 'shiny' ? 'shiny' : 'normal';
    const {selectFilter} = useQueryFilters();

    const [isPokemonModalOpen, {turnOn: turnPokemonModalOn, turnOff: turnPokemonModalOff}]: any = useToggle(false);
    const [isUtilitiesModalOpen, {turnOn: turnUtilitiesModalOn, turnOff: turnUtilitiesModalOff}]: any = useToggle(false);
    const [isFiltersModalOpen, {turnOn: turnFiltersModalOn, turnOff: turnFiltersModalOff}]: any = useToggle(false);

    const [isFormView, setIsFormView] = useState(true);
    const [pokemon, setPokemon] = useState<Pokemon | undefined>(undefined);
    const [showVariantSelected, setShowVariantSelected] = useState<CollectionVariant | undefined>(undefined);
    const [density, setDensity] = useState<Density>('compact');
    /* La mejor pokeball arriba de cada tarjeta. Prendida de entrada: es
       el dato por el que se entra a la pantalla cuando se sale a cazar. */
    const [showPokeballs, setShowPokeballs] = useState(true);

    /* Una colección basada en una pokédex no tiene cadenas evolutivas que
       agrupar: siempre se ve en el orden de la pokédex. */
    const isPokedexCollection = !!collection?.pokedexId && !collection?.pokemonIds?.length;
    const [groupBy, setGroupBy] = useState<GroupBy>('evolution');
    const isGroupView = !isPokedexCollection && groupBy === 'evolution';

    const chains = useInfinitePokeChains(isGroupView);

    const pokedex = useInfinitePokes(!isGroupView);

    /* La lista que se está mirando: por evoluciones o por pokédex. */
    const list = isGroupView ? chains : pokedex;

    /*
     * ─── Por qué `fetching` está en las dependencias ─────────────────────────
     * Dependiendo sólo de `inView`, el efecto corría cuando el centinela ENTRABA
     * a la vista y nunca más. En una pantalla alta una página no llena el
     * viewport: el centinela seguía visible después de traerla, `inView` seguía
     * en `true` sin cambiar, y la carga se cortaba dejando media pantalla vacía.
     *
     * Con `fetching`, al terminar cada página el efecto se re-evalúa y encadena
     * hasta llenar la pantalla. `hasNextPage` corta el bucle.
     */
    useEffect(() => {
        if (inView && list.hasNextPage && !list.fetching) list.fetchNextPage();
    }, [inView, isGroupView, list.hasNextPage, list.fetching]);

    const handleUpdatePokemon = async (updated: PokemonFromCollection) => {
        /* Como al marcar una variante desde la grilla: si sólo se cargó el
           estado de una variante, el registro igual necesita un estado propio. */
        const hasVariantStatus = Object.values(updated.variants || {}).some(Boolean);
        await savePokeCollected(hasVariantStatus && !updated.status ? {...updated, status: 'pending'} : updated);
        turnPokemonModalOff();
    };

    const handleVariantChange = async (poke: PokemonFromCollection, nextStatus: Status, target: CollectionVariant) => {
        const variants = poke.variants || {};
        variants[target.type] = nextStatus;
        await savePokeCollected({...poke, status: poke.status || 'pending', variants});
    };

    /* Click derecho: el que falta pasa a conseguido y el conseguido, a perfecto.
       Uno perfecto queda como está: antes volvía a conseguido. */
    const handlePokemonRightClick = async (poke: PokemonFromCollection) => {
        const current = showVariantSelected ? poke.variants?.[showVariantSelected.type] : poke.status;
        const next = getRightClickStatus(current);
        if (!showVariantSelected) return savePokeCollected({...poke, status: next});
        return handleVariantChange(poke, next, showVariantSelected);
    };

    const handleFromGoChange = (poke: PokemonFromCollection) =>
        savePokeCollected({...poke, isFromGo: !poke.isFromGo});

    const handleAlphaChange = (poke: PokemonFromCollection) =>
        savePokeCollected({...poke, alpha: !poke.alpha});

    const handlePokemonClick = (clicked: Pokemon) => {
        setPokemon(clicked);
        turnPokemonModalOn();
    };

    /** Lo que hay cargado de este pokémon, o un registro vacío listo para crear. */
    const findPokeCollected = (found = pokemon): PokemonFromCollection => {
        const empty = {
            variant,
            variants: {},
            quantity: 0,
            observations: [],
            status: '' as Status,
            isFromGo: false,
            alpha: false,
        };

        if (!found) {
            return {...empty, _id: '', userId: '', collectionId: '', id: 0, region: '', gender: 'male'};
        }

        const key = `${found.id}-${found.region}-${variant}-${found.gender}${found.form ? `-${found.form}` : ''}`;
        const collected = pokesCollected.get(key);
        if (collected) return collected;

        return {
            ...empty,
            _id: undefined as unknown as string,
            userId: undefined as unknown as string,
            collectionId: id,
            id: found.id,
            region: found.region,
            gender: found.gender,
            form: found.form,
        };
    };

    if (!collection) return <div/>;

    const {items: groups, loading, fetching} = list;

    return (
        <PageContainer rhythm={'none'} className={styles.page}>
            <PageHeaderBar>
                <PageHeaderRow align={'end'}>
                    <PageHeaderTitle title={collection.name}
                                     subtitle={collection.description}/>
                    <div className={styles.headerActions}>
                        <VariantSwitch/>
                        <div className={styles.search}><PokemonFilterName/></div>
                    </div>
                </PageHeaderRow>

                <PageHeaderRow>
                    <div className={styles.filters}>
                        <LabeledControl label={'Estado'}>
                            <StatusChips selected={status as string}
                                         onChange={(next) => selectFilter('status', next ?? '')}/>
                        </LabeledControl>

                        {collection.variants.length > 0 && (
                            <LabeledControl label={'Marcar'}>
                                <ViewVariantsPanel variants={collection.variants}
                                                   onVariantChange={setShowVariantSelected}/>
                            </LabeledControl>
                        )}
                    </div>

                    <div className={styles.viewControls}>
                        {!isPokedexCollection && (
                            <LabeledControl label={'Agrupar'}>
                                <SegmentedControl label={'Cómo se agrupan los pokémon'}
                                                  size={'sm'}
                                                  value={groupBy}
                                                  onChange={setGroupBy}
                                                  options={[
                                                      {value: 'evolution', label: 'Evoluciones'},
                                                      {value: 'pokedex', label: 'Pokédex'},
                                                  ]}/>
                            </LabeledControl>
                        )}

                        <LabeledControl label={'Vista'}>
                            <SegmentedControl label={'Densidad de la grilla'}
                                              size={'sm'}
                                              value={density}
                                              onChange={setDensity}
                                              options={[
                                                  {value: 'compact', label: 'Compacta'},
                                                  {value: 'large', label: 'Amplia'},
                                              ]}/>
                        </LabeledControl>

                        <LabeledControl label={'Pokeballs'}>
                            <SegmentedControl label={'Las pokeballs en las tarjetas'}
                                              size={'sm'}
                                              value={showPokeballs ? 'show' : 'hide'}
                                              onChange={(next) => setShowPokeballs(next === 'show')}
                                              options={[
                                                  {value: 'show', label: 'Mostrar'},
                                                  {value: 'hide', label: 'Ocultar'},
                                              ]}/>
                        </LabeledControl>

                        <Button variant={'outline'}
                                size={'sm'}
                                onClick={turnFiltersModalOn}
                                iconStart={<FontAwesomeIcon icon={faFilter}/>}>
                            Filtros
                        </Button>

                        <Button variant={'ghost'}
                                intent={'neutral'}
                                size={'sm'}
                                onClick={turnUtilitiesModalOn}
                                iconStart={<FontAwesomeIcon icon={faScrewdriverWrench}/>}>
                            Utilidades
                        </Button>
                    </div>
                </PageHeaderRow>
            </PageHeaderBar>

            <div className={styles.body}>
                <PokemonCardsSection groups={groups}
                                     findPokeCollected={findPokeCollected}
                                     onPokemonClick={handlePokemonClick}
                                     onPokemonRightClick={handlePokemonRightClick}
                                     onVariantChange={handleVariantChange}
                                     onFromGoChange={handleFromGoChange}
                                     onAlphaChange={handleAlphaChange}
                                     variant={variant}
                                     variantToShow={showVariantSelected}
                                     variants={collection.variants}
                                     fetching={fetching}
                                     loading={loading}
                                     cardType={density}
                                     showPokeballs={showPokeballs}
                                     evolutionConditions={evolutionConditions}/>

                <div ref={loadMoreRef}/>
            </div>

            <CollectionUtilitiesModal isOpen={isUtilitiesModalOpen}
                                      onClose={turnUtilitiesModalOff}
                                      collectionId={id}
                                      collectionName={collection.name}/>

            <FiltersModal isOpen={isFiltersModalOpen} onClose={turnFiltersModalOff} collection={collection}/>

            <PokemonFromCollectionModal pokemon={pokemon}
                                        pokemonCollected={findPokeCollected()}
                                        isOpen={isPokemonModalOpen}
                                        onClose={turnPokemonModalOff}
                                        onFormSubmit={handleUpdatePokemon}
                                        isFormView={isFormView}
                                        onChangeFormView={() => setIsFormView(!isFormView)}
                                        variant={variant}
                                        collectionVariants={collection.variants}
                                        evolutionCondition={pokemon ? evolutionConditions?.get(pokemon.id) : undefined}/>
        </PageContainer>
    );
};
