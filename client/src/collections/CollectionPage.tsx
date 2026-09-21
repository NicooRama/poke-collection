import {useState} from 'react';
import {
    AutoGrid,
    Button,
    EmptyState,
    LinkButton,
    Modal,
    PageContainer,
    PageHeaderBar,
    PageHeaderRow,
    PageHeaderTitle,
    SearchField,
    SkeletonLoader,
    Text,
} from '@consus/react-ui';
import {faPlus} from '@fortawesome/free-solid-svg-icons';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {useCollections, useRemoveCollection, useReorderCollections} from './collection.hooks';
import {Collection} from './collection.interface';
import {history} from '../shared/history';
import {CollectionCardsSkeletons} from './components/CollectionCardsSkeletons/CollectionCardsSkeletons';
import {CollectionCard} from './components/CollectionCard/CollectionCard';
import {SortableCollections} from './components/SortableCollections/SortableCollections';
import {useQueryFilters} from '../core/hooks/useQueryFilters';
import {useDebounceFilterName} from '../shared/hooks/useDebounceFilterName';
import styles from './CollectionPage.module.css';

/**
 * El listado de colecciones.
 *
 * ─── Qué cambió ──────────────────────────────────────────────────────────────
 * · Tiene encabezado. Antes la pantalla empezaba directamente en las tarjetas y
 *   lo único que decía dónde estabas era el sidebar.
 * · Se pueden buscar por nombre. El filtro ya lo soportaba `useCollections`
 *   —lee `?name=` de la URL— pero no había con qué escribirlo.
 * · La grilla aprovecha el ancho. `ListCardsContainer` fijaba las columnas en
 *   `minmax(250px, 300px)` con `justify-content: center`: en un monitor ancho
 *   dejaba una columna angosta en el medio y el resto vacío.
 * · "Nueva colección" es un botón del encabezado y no una tarjeta fantasma al
 *   final de la grilla, donde quedaba después de scrollear todo.
 * · Se pueden reordenar arrastrándolas de la manija, y el orden se guarda.
 */
export const CollectionPage = () => {
    const [collections, loadingCollections] = useCollections();
    const [removeCollection, removing] = useRemoveCollection();
    const [reorderCollections] = useReorderCollections();
    const {params} = useQueryFilters();

    const [search, setSearch] = useState((params.name as string) ?? '');
    useDebounceFilterName(search);

    /* La confirmación es un diálogo y no un popover: borrar una colección se
       lleva todo lo cargado adentro, y el popover se cerraba con un click
       afuera sin que quedara claro si había pasado algo. */
    const [toRemove, setToRemove] = useState<Collection | undefined>(undefined);

    const loading = loadingCollections || removing;

    const confirmRemove = async () => {
        if (!toRemove) return;
        await removeCollection(toRemove._id);
        setToRemove(undefined);
        history.push('/colecciones');
    };

    return (
        <PageContainer rhythm={'none'} className={styles.page}>
            <PageHeaderBar>
                <PageHeaderRow align={'end'}>
                    <PageHeaderTitle title={'Colecciones'}
                                     subtitle={loading
                                         ? 'Cargando…'
                                         : `${collections.length} ${collections.length === 1 ? 'colección' : 'colecciones'}`}/>
                    <div className={styles.headerActions}>
                        <SearchField value={search}
                                     onChange={setSearch}
                                     placeholder={'Buscar por nombre…'}
                                     width={240}/>
                        <LinkButton to={'/colecciones/nueva'}
                                    variant={'solid'}
                                    intent={'brand'}
                                    iconStart={<FontAwesomeIcon icon={faPlus}/>}>
                            Nueva colección
                        </LinkButton>
                    </div>
                </PageHeaderRow>
            </PageHeaderBar>

            <div className={styles.body}>
                <SkeletonLoader loading={loading} skeleton={<CollectionCardsSkeletons/>}>
                    {collections.length === 0 ? (
                        <EmptyState title={search ? 'Ninguna colección coincide' : 'Todavía no tenés colecciones'}
                                    description={search
                                        ? 'Probá con otro nombre.'
                                        : 'Una colección agrupa los pokémon que vas consiguiendo.'}
                                    headingLevel={2}
                                    action={search
                                        ? <Button variant={'outline'} onClick={() => setSearch('')}>Ver todas</Button>
                                        : <LinkButton to={'/colecciones/nueva'} variant={'solid'} intent={'brand'}>
                                            Crear la primera
                                        </LinkButton>}/>
                    ) : (
                        /*
                         * Con una búsqueda activa la grilla es un RECORTE, y
                         * guardar el orden de un recorte pisaría la posición de
                         * las que no se están viendo. Ahí se ven sin manija.
                         */
                        search ? (
                            <AutoGrid minItemWidth={260} gap={'md'}>
                                {collections.map((collection: Collection) => (
                                    <CollectionCard key={collection._id}
                                                    collection={collection}
                                                    onEdit={() => history.push(`/colecciones/${collection._id}/editar`)}
                                                    onRemove={() => setToRemove(collection)}/>
                                ))}
                            </AutoGrid>
                        ) : (
                            <SortableCollections collections={collections}
                                                 onReorder={reorderCollections}
                                                 onEdit={(collection) => history.push(`/colecciones/${collection._id}/editar`)}
                                                 onRemove={setToRemove}/>
                        )
                    )}
                </SkeletonLoader>
            </div>

            <Modal open={!!toRemove}
                   onClose={() => setToRemove(undefined)}
                   title={'Eliminar colección'}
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
                    Se va a eliminar <b>{toRemove?.name}</b> y todo lo que tengas cargado adentro. No se puede deshacer.
                </Text>
            </Modal>
        </PageContainer>
    );
};
