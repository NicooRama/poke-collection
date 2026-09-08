import {useEffect, useState} from 'react';
import {
    AutoGrid,
    Button,
    ChipGroup,
    EmptyState,
    LabeledControl,
    LinkButton,
    Modal,
    PageContainer,
    PageHeaderBar,
    PageHeaderRow,
    PageHeaderTitle,
    SearchField,
    SkeletonSquare,
    Text,
    ToggleChip,
    useDebounce,
} from '@consus/react-ui';
import {faPlus} from '@fortawesome/free-solid-svg-icons';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {useInView} from 'react-intersection-observer';
import {StrUtils} from '@consus/js-utils';
import {TOMY_REGIONS, TomyVariant} from './tomyVariant.interface';
import {useInfiniteTomyVariants, useRemoveTomyVariant} from './tomyVariant.hooks';
import {TomyVariantCard} from './components/TomyVariantCard';
import {useIsAdmin} from '../authentication/role/role.hooks';
import styles from './TomyVariantListPage.module.css';

/**
 * El catálogo de variantes Tomy.
 *
 * ─── Qué cambió ──────────────────────────────────────────────────────────────
 * · La región era un `<select>` nativo con su propio alto, borde y radio
 *   escritos a mano para parecerse a los controles de la librería. Con siete
 *   opciones no hace falta desplegar nada: son chips, igual que el resto de la app.
 * · La búsqueda pedía al servidor en CADA tecla. Ahora espera a que se termine
 *   de escribir.
 * · Había grilla de cuatro columnas fijas y ningún estado de carga
 *   (`skeleton={<div/>}`) ni de vacío: buscando algo que no existía la pantalla
 *   quedaba en blanco sin decir nada.
 * · "Agregar variante" era la primera tarjeta de la grilla; ahora es la acción
 *   del encabezado, que es donde se la busca.
 */
export const TomyVariantListPage = () => {
    const [isAdmin] = useIsAdmin();

    const [search, setSearch] = useState('');
    /* Sin esto cada tecla dispara un pedido, y las respuestas vuelven
       desordenadas: la última en llegar no es la de lo último que se escribió. */
    const [debouncedSearch] = useDebounce<string>(search, 300);
    const [region, setRegion] = useState('');

    const {items: variants, loading, fetching, hasNextPage, fetchNextPage} = useInfiniteTomyVariants({
        region,
        search: debouncedSearch,
    });
    const [removeTomyVariant, removing] = useRemoveTomyVariant();
    const [toRemove, setToRemove] = useState<TomyVariant | undefined>(undefined);

    const {ref: loadMoreRef, inView} = useInView();

    /*
     * ─── Por qué `fetching` está en las dependencias ─────────────────────────
     * El efecto dependía sólo de `inView`, así que sólo corría cuando el
     * centinela ENTRABA a la vista. En una pantalla alta, una página de 24 no
     * llena el viewport: el centinela quedaba visible después de traerla, `inView`
     * seguía en `true` sin cambiar, el efecto no se volvía a evaluar y el scroll
     * infinito se cortaba dejando un hueco abajo.
     *
     * Con `fetching`, al terminar cada página el efecto se re-evalúa: si el
     * centinela sigue a la vista pide la siguiente, hasta llenar la pantalla.
     * `hasNextPage` es lo que corta el bucle cuando no queda nada más.
     */
    useEffect(() => {
        if (inView && hasNextPage && !fetching) fetchNextPage();
    }, [inView, hasNextPage, fetching]);

    const hasFilters = !!search || !!region;

    const clearFilters = () => {
        setSearch('');
        setRegion('');
    };

    const confirmRemove = async () => {
        if (!toRemove?._id) return;
        await removeTomyVariant(toRemove._id);
        setToRemove(undefined);
    };

    return (
        <PageContainer rhythm={'none'} className={styles.page}>
            <PageHeaderBar>
                <PageHeaderRow align={'end'}>
                    <PageHeaderTitle title={'Variantes Tomy'}
                                     subtitle={loading
                                         ? 'Cargando…'
                                         : `${variants.length}${fetching ? '+' : ''} variantes`}/>
                    <div className={styles.headerActions}>
                        <SearchField value={search}
                                     onChange={setSearch}
                                     placeholder={'Buscar por Pokémon…'}
                                     width={240}/>
                        {isAdmin && (
                            <LinkButton to={'/tomy-variants/nuevo'}
                                        variant={'solid'}
                                        intent={'brand'}
                                        iconStart={<FontAwesomeIcon icon={faPlus}/>}>
                                Nueva variante
                            </LinkButton>
                        )}
                    </div>
                </PageHeaderRow>

                <PageHeaderRow>
                    <LabeledControl label={'Región'}>
                        <ChipGroup label={'Región'} scrollOnMobile={true}>
                            <ToggleChip label={'Todas'}
                                        selected={!region}
                                        onClick={() => setRegion('')}/>
                            {TOMY_REGIONS.map((current) => (
                                <ToggleChip key={current}
                                            label={StrUtils.firstCapitalize(current)}
                                            selected={region === current}
                                            onClick={() => setRegion(region === current ? '' : current)}/>
                            ))}
                        </ChipGroup>
                    </LabeledControl>
                </PageHeaderRow>
            </PageHeaderBar>

            <div className={styles.body}>
                {loading ? (
                    <AutoGrid minItemWidth={160} gap={'md'}>
                        {Array.from({length: 12}).map((_, index) => (
                            <SkeletonSquare key={index} height={'220px'} width={'100%'}/>
                        ))}
                    </AutoGrid>
                ) : variants.length === 0 ? (
                    <EmptyState title={hasFilters ? 'Ninguna variante coincide' : 'Todavía no hay variantes'}
                                description={hasFilters
                                    ? 'Probá con otro nombre o cambiá la región.'
                                    : 'Las carga el scraper, o se pueden agregar a mano.'}
                                headingLevel={2}
                                action={hasFilters
                                    ? <Button variant={'outline'} onClick={clearFilters}>Limpiar filtros</Button>
                                    : isAdmin
                                        ? <LinkButton to={'/tomy-variants/nuevo'} variant={'solid'} intent={'brand'}>
                                            Agregar la primera
                                        </LinkButton>
                                        : undefined}/>
                ) : (
                    <AutoGrid minItemWidth={160} gap={'md'}>
                        {variants.map((variant: TomyVariant) => (
                            <TomyVariantCard key={variant._id}
                                             variant={variant}
                                             editUrl={`/tomy-variants/${variant._id}/editar`}
                                             onRemove={() => setToRemove(variant)}/>
                        ))}
                    </AutoGrid>
                )}

                {fetching && !loading && <Text size={'sm'} color={'muted'}>Cargando más…</Text>}
                <div ref={loadMoreRef}/>
            </div>

            {/* Un solo diálogo para toda la grilla: uno por tarjeta serían
                cuarenta `<dialog>` montados para usar como mucho uno. */}
            <Modal open={!!toRemove}
                   onClose={() => setToRemove(undefined)}
                   title={'Eliminar variante'}
                   size={'sm'}
                   footer={
                       <>
                           <Button variant={'ghost'} intent={'neutral'} onClick={() => setToRemove(undefined)}>
                               Cancelar
                           </Button>
                           <Button variant={'solid'} intent={'danger'} loading={removing} onClick={confirmRemove}>
                               Eliminar
                           </Button>
                       </>
                   }>
                <Text size={'sm'}>
                    Se va a eliminar <b>{toRemove?.variantName}</b>
                    {toRemove?.pokemonName ? ` de ${toRemove.pokemonName}` : ''}. No se puede deshacer.
                </Text>
            </Modal>
        </PageContainer>
    );
};
