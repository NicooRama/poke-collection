import {useEffect, useMemo, useState} from 'react';
import {useSearchParams} from 'react-router-dom';
import {useInView} from 'react-intersection-observer';
import {
    Button,
    Card,
    ChipGroup,
    EmptyState,
    LabeledControl,
    LinkButton,
    Meter,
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
    useIsMobile,
} from '@consus/react-ui';
import {faArrowLeft} from '@fortawesome/free-solid-svg-icons';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {useCollections} from '../collection.hooks';
import {useAllPokemons} from '../../pokes/pokemon.hooks';
import {Collection, Pokemon, PokemonVariant} from '../collection.interface';
import {useCollectionMemberships, usePokesCollectedFor} from './collectionCompare.hooks';
import {
    COLLECTIONS_PARAM,
    filterLines,
    linesOf,
    MIN_COMPARED_COLLECTIONS,
    parseIds,
    summarize,
} from './collectionCompare.utils';
import {EvolutionLineTable} from './components/EvolutionLineTable';
import {EvolutionLineCards} from './components/EvolutionLineCards';
import styles from './CollectionComparePage.module.css';

/** Cuántas líneas se dibujan por tanda. Ver el comentario del centinela. */
const LINES_PER_PAGE = 15;

/**
 * Comparar colecciones: todos los pokémon de las colecciones elegidas, agrupados
 * por línea evolutiva, con su estado en cada una.
 *
 * ─── Por qué la línea evolutiva es la unidad ─────────────────────────────────
 * Es la pregunta que uno se hace de verdad: si estoy por marcar un Charmander,
 * quiero saber si en la otra colección ya tengo el Charizard. Por eso el
 * buscador, cuando encuentra un pokémon, trae su familia ENTERA y no sólo a él.
 *
 * ─── Por qué se resuelve en el cliente ───────────────────────────────────────
 * No hay endpoint de comparación y no hace falta: el catálogo de pokémon ya se
 * trae entero (`useAllPokemons`, cacheado y compartido con las otras pantallas),
 * y lo cargado de cada colección sale de la MISMA `queryKey` que usa el detalle.
 * Entrar acá después de mirar una colección no pide nada nuevo, y marcar un
 * pokémon allá se refleja acá.
 */
export const CollectionComparePage = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const isMobile = useIsMobile(992);

    const [collections, loadingCollections] = useCollections();
    const [pokemons, loadingPokemons] = useAllPokemons();

    const selectedIds = parseIds(searchParams.get(COLLECTIONS_PARAM));
    const variant: PokemonVariant = searchParams.get('variante') === 'shiny' ? 'shiny' : 'normal';
    /* Se muestran salvo que se pidan ocultar: son parte de lo que se compara. */
    const showVariants = searchParams.get('variantes') !== 'no';

    const [search, setSearch] = useState('');
    const [shown, setShown] = useState(LINES_PER_PAGE);

    const [collectedByCollection, loadingCollected] = usePokesCollectedFor(selectedIds);

    const setParam = (key: string, value: string) => {
        const next = new URLSearchParams(searchParams);
        if (value) next.set(key, value);
        else next.delete(key);
        setSearchParams(next, {replace: true});
    };

    const toggleCollection = (id: string) => {
        const next = selectedIds.includes(id)
            ? selectedIds.filter((selected) => selected !== id)
            : [...selectedIds, id];
        setParam(COLLECTIONS_PARAM, next.join(','));
    };

    /* Sólo las elegidas, y EN EL ORDEN de la query: así las columnas de la tabla
       no se reordenan al agregar una. */
    const compared = useMemo(
        () => selectedIds
            .map((id) => (collections as Collection[]).find((collection) => collection._id === id))
            .filter(Boolean) as Collection[],
        [selectedIds, collections]);

    /* Qué pokémon abarca cada una: sin esto, una colección shadow o de pokédex
       daba por incluida toda su generación y marcaba como faltantes pokémon que
       ni siquiera existen en ella. */
    const [memberships, loadingMemberships] = useCollectionMemberships(compared);

    const allLines = useMemo(
        () => linesOf(pokemons as Pokemon[], compared, memberships),
        [pokemons, compared, memberships]);

    const lines = useMemo(() => filterLines(allLines, search), [allLines, search]);

    const summary = useMemo(
        () => summarize(lines, compared, memberships, collectedByCollection, variant),
        [lines, compared, memberships, collectedByCollection, variant]);

    const pokemonCount = useMemo(() => lines.reduce((total, line) => total + line.length, 0), [lines]);

    /* El control sólo aparece si hay algo que mostrar: no todas las colecciones
       definen variantes, y un interruptor que no hace nada confunde. */
    const hasVariants = compared.some((collection) => (collection.variants ?? []).length > 0);
    const enoughCollections = compared.length >= MIN_COMPARED_COLLECTIONS;

    /* Al cambiar lo que se está mirando se vuelve al principio: si no, un filtro
       que deja tres líneas seguiría creyendo que ya mostró cien. */
    useEffect(() => setShown(LINES_PER_PAGE), [search, selectedIds.join(','), variant]);

    /*
     * Se dibujan de a tandas porque la lista es larga: comparar dos colecciones
     * de novena son más de mil pokémon, y cada uno son N celdas con sus
     * variantes. `fetching` no existe acá —está todo en memoria— pero el
     * centinela necesita re-evaluarse al crecer: por eso `shown` está en las
     * dependencias, si no en una pantalla alta la primera tanda no llena el
     * viewport y la carga se corta.
     *
     * El centinela lo dibuja la vista y no esta pantalla: en escritorio lo que
     * scrollea es el panel de la tabla, no la página, así que tiene que quedar
     * adentro de ese panel para llegar a verse.
     */
    const {ref: loadMoreRef, inView} = useInView();

    useEffect(() => {
        if (inView && shown < lines.length) setShown((current) => current + LINES_PER_PAGE);
    }, [inView, shown, lines.length]);

    const visibleLines = lines.slice(0, shown);

    const ListView = isMobile ? EvolutionLineCards : EvolutionLineTable;

    return (
        <PageContainer rhythm={'none'} className={styles.page}>
            <PageHeaderBar>
                <PageHeaderRow align={'end'}>
                    <PageHeaderTitle title={'Comparar colecciones'}
                                     subtitle={enoughCollections
                                         ? `${pokemonCount} pokémon en ${lines.length} ${lines.length === 1 ? 'línea' : 'líneas'}`
                                         : 'Mirá el estado de cada pokémon en varias colecciones a la vez'}/>

                    <LinkButton to={'/colecciones'}
                                variant={'outline'}
                                intent={'neutral'}
                                size={'sm'}
                                iconStart={<FontAwesomeIcon icon={faArrowLeft}/>}>
                        Ver colecciones
                    </LinkButton>
                </PageHeaderRow>

                <PageHeaderRow>
                    <LabeledControl label={`Colecciones a comparar (${compared.length})`}
                                    direction={'column'}
                                    className={styles.fullRow}>
                        <SkeletonLoader loading={loadingCollections}
                                        skeleton={<SkeletonSquare height={'36px !important'}/>}>
                            {/* Chips y no un selector por columna: las colecciones son
                                pocas y se comparan de a varias, así que tildarlas es
                                más directo que agregar slots de a uno. */}
                            <ChipGroup label={'Colecciones a comparar'} scrollOnMobile={true}>
                                {(collections as Collection[]).map((collection) => (
                                    <ToggleChip key={collection._id}
                                                label={collection.name}
                                                selected={selectedIds.includes(collection._id)}
                                                onClick={() => toggleCollection(collection._id)}/>
                                ))}
                            </ChipGroup>
                        </SkeletonLoader>
                    </LabeledControl>
                </PageHeaderRow>

                {enoughCollections && (
                    <PageHeaderRow>
                        {/* El buscador FILTRA lo que ya está a la vista; no es la
                            condición para que aparezca algo. */}
                        <SearchField value={search}
                                     onChange={setSearch}
                                     placeholder={'Filtrar por nombre o número…'}
                                     width={260}/>

                        <div className={styles.viewControls}>
                            <LabeledControl label={'Sprites'}>
                                <SegmentedControl label={'Variante de los sprites'}
                                                  size={'sm'}
                                                  value={variant}
                                                  onChange={(next) => setParam('variante', next === 'shiny' ? 'shiny' : '')}
                                                  options={[
                                                      {value: 'normal', label: 'Normal'},
                                                      {value: 'shiny', label: 'Shiny'},
                                                  ]}/>
                            </LabeledControl>

                            {hasVariants && (
                                <LabeledControl label={'Variantes'}>
                                    <SegmentedControl label={'Mostrar las variantes de cada colección'}
                                                      size={'sm'}
                                                      value={showVariants ? 'si' : 'no'}
                                                      onChange={(next) => setParam('variantes', next === 'no' ? 'no' : '')}
                                                      options={[
                                                          {value: 'si', label: 'Mostrar'},
                                                          {value: 'no', label: 'Ocultar'},
                                                      ]}/>
                                </LabeledControl>
                            )}
                        </div>
                    </PageHeaderRow>
                )}
            </PageHeaderBar>

            <div className={styles.body}>
                {!enoughCollections ? (
                    <EmptyState title={'Elegí al menos dos colecciones'}
                                description={'Tildá arriba las que quieras comparar.'}
                                headingLevel={2}/>
                ) : (
                    <SkeletonLoader loading={loadingPokemons || loadingCollected || loadingMemberships}
                                    skeleton={<SkeletonSquare height={'420px !important'}/>}>
                        <div className={styles.summary}>
                            {summary.map(({collection, owned, total}) => (
                                <Card as={'section'} key={collection._id} className={styles.summaryCard}>
                                    <Stat label={collection.name} value={`${owned} de ${total}`}/>
                                    <Meter value={owned}
                                           max={total || 1}
                                           intent={'success'}
                                           label={`Conseguidos en ${collection.name}`}
                                           valueText={`${owned} de ${total} conseguidos`}/>
                                </Card>
                            ))}
                        </div>

                        {lines.length === 0 ? (
                            <EmptyState title={'Ningún pokémon coincide'}
                                        description={'Probá con otro nombre o con el número.'}
                                        variant={'plain'}
                                        headingLevel={2}
                                        action={<Button variant={'outline'} onClick={() => setSearch('')}>
                                            Ver todos
                                        </Button>}/>
                        ) : (
                            <ListView lines={visibleLines}
                                      collections={compared}
                                      memberships={memberships}
                                      collectedByCollection={collectedByCollection}
                                      variant={variant}
                                      showVariants={showVariants}
                                      footer={shown < lines.length && (
                                          /* El centinela ES este pie, con alto
                                             propio: un div vacío apoyado justo
                                             en el borde donde el panel recorta
                                             no llega a contar como visible, y la
                                             carga no encadenaba nunca. De paso
                                             dice cuánto falta, que en una lista
                                             de mil pokémon no es poco. */
                                          <div ref={loadMoreRef} className={styles.more}>
                                              <Text size={'xs'} color={'muted'}>
                                                  Mostrando {shown} de {lines.length} líneas…
                                              </Text>
                                          </div>
                                      )}/>
                        )}
                    </SkeletonLoader>
                )}
            </div>
        </PageContainer>
    );
};
