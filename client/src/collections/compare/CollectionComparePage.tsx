import {useMemo} from 'react';
import {useSearchParams} from 'react-router-dom';
import {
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
    SegmentedControl,
    SkeletonLoader,
    SkeletonSquare,
    Stat,
    Text,
    ToggleChip,
} from '@consus/react-ui';
import {faArrowLeft} from '@fortawesome/free-solid-svg-icons';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {useCollections} from '../collection.hooks';
import {useAllPokemons} from '../../pokes/pokemon.hooks';
import {PokemonsTypehead} from '../../core/components/PokemonsTypehead/PokemonsTypehead';
import {Collection, Pokemon, PokemonVariant} from '../collection.interface';
import {displayPokemon} from '../../home/pokemon.utils';
import {usePokesCollectedFor} from './collectionCompare.hooks';
import {
    COLLECTIONS_PARAM,
    evolutionLineOf,
    MIN_COMPARED_COLLECTIONS,
    parseIds,
    POKEMON_PARAM,
    summarize,
} from './collectionCompare.utils';
import {EvolutionLineTable} from './components/EvolutionLineTable';
import styles from './CollectionComparePage.module.css';

/**
 * Comparar colecciones: buscás un pokémon y ves su línea evolutiva completa en
 * todas las colecciones elegidas.
 *
 * ─── Por qué la línea entera y no sólo el pokémon buscado ────────────────────
 * Es la pregunta que uno se hace de verdad: si estoy por marcar un Charmander,
 * quiero saber si en la otra colección ya tengo el Charizard. Buscar de a uno
 * obligaría a tres búsquedas para responder lo mismo.
 *
 * ─── Por qué se resuelve en el cliente ───────────────────────────────────────
 * No hay endpoint de comparación y no hace falta: el catálogo de pokémon ya se
 * trae entero para el buscador (`useAllPokemons`, cacheado y compartido con las
 * otras pantallas que lo usan), y lo cargado de cada colección sale de la MISMA
 * `queryKey` que usa el detalle. Entrar acá después de mirar una colección no
 * pide nada nuevo, y marcar un pokémon allá se refleja acá.
 */
export const CollectionComparePage = () => {
    const [searchParams, setSearchParams] = useSearchParams();

    const [collections, loadingCollections] = useCollections();
    const [pokemons, loadingPokemons] = useAllPokemons();

    const selectedIds = parseIds(searchParams.get(COLLECTIONS_PARAM));
    const pokemonId = Number(searchParams.get(POKEMON_PARAM)) || undefined;
    const variant: PokemonVariant = searchParams.get('variante') === 'shiny' ? 'shiny' : 'normal';
    /* Se muestran salvo que se pidan ocultar: son parte de lo que se compara. */
    const showVariants = searchParams.get('variantes') !== 'no';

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

    const pokemon = useMemo(
        () => (pokemons as Pokemon[]).find((candidate) => candidate.id === pokemonId),
        [pokemons, pokemonId]);

    const line = useMemo(() => evolutionLineOf(pokemons as Pokemon[], pokemon), [pokemons, pokemon]);

    const summary = useMemo(
        () => summarize(line, compared, collectedByCollection, variant),
        [line, compared, collectedByCollection, variant]);

    /* El control sólo aparece si hay algo que mostrar: no todas las colecciones
       definen variantes, y un interruptor que no hace nada confunde. */
    const hasVariants = compared.some((collection) => (collection.variants ?? []).length > 0);

    const enoughCollections = compared.length >= MIN_COMPARED_COLLECTIONS;
    const ready = enoughCollections && !!pokemon;

    return (
        <PageContainer rhythm={'none'} className={styles.page}>
            <PageHeaderBar>
                <PageHeaderRow align={'end'}>
                    <PageHeaderTitle title={'Comparar colecciones'}
                                     subtitle={'Buscá un pokémon y mirá su línea evolutiva en cada colección'}/>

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
                        <SkeletonLoader loading={loadingCollections} skeleton={<SkeletonSquare height={'36px !important'}/>}>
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

                <PageHeaderRow>
                    <div className={styles.search}>
                        <PokemonsTypehead pokemons={pokemons}
                                          label={'Pokémon'}
                                          placeholder={'Escribí un nombre o un número…'}
                                          onSelectPokemon={(selected: Pokemon) =>
                                              setParam(POKEMON_PARAM, String(selected.id))}/>
                    </div>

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
            </PageHeaderBar>

            <div className={styles.body}>
                {!enoughCollections ? (
                    <EmptyState title={'Elegí al menos dos colecciones'}
                                description={'Tildá arriba las que quieras comparar.'}
                                headingLevel={2}/>
                ) : !pokemon ? (
                    <EmptyState title={'Buscá un pokémon'}
                                description={'Te mostramos su línea evolutiva completa en cada colección elegida.'}
                                headingLevel={2}/>
                ) : (
                    <SkeletonLoader loading={loadingPokemons || loadingCollected}
                                    skeleton={<SkeletonSquare height={'320px !important'}/>}>
                        <div className={styles.summary}>
                            {summary.map(({collection, owned, total}) => (
                                <Card as={'section'} key={collection._id} className={styles.summaryCard}>
                                    <Stat label={collection.name} value={`${owned} de ${total}`}/>
                                    <Meter value={owned}
                                           max={total || 1}
                                           intent={'success'}
                                           label={`Conseguidos de la línea en ${collection.name}`}
                                           valueText={`${owned} de ${total} conseguidos`}/>
                                </Card>
                            ))}
                        </div>

                        <Card as={'section'} padding={'none'} className={styles.tableCard}>
                            <div className={styles.tableHead}>
                                <Text size={'sm'} weight={'semiBold'}>
                                    Línea evolutiva de {displayPokemon(pokemon)}
                                </Text>
                                <Text size={'xs'} color={'muted'}>
                                    {line.length} {line.length === 1 ? 'pokémon' : 'pokémon'}
                                </Text>
                            </div>

                            <EvolutionLineTable line={line}
                                                collections={compared}
                                                collectedByCollection={collectedByCollection}
                                                variant={variant}
                                                showVariants={showVariants}/>
                        </Card>
                    </SkeletonLoader>
                )}
            </div>
        </PageContainer>
    );
};
