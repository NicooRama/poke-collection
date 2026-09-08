import {useMemo, useState} from 'react';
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
import {history} from '../../../shared/history';
import {useEventChecklists, useRemoveEventChecklist} from './eventChecklist.hooks';
import {EventChecklist} from './eventChecklist.interface';
import {getPokemonIds} from './eventChecklist.utils';
import {EventChecklistCard} from '../components/EventChecklistCard/EventChecklistCard';
import {EventChecklistsSkeleton} from './components/EventChecklistsSkeleton';
import {useIsAdmin} from '../../../authentication/role/role.hooks';
import styles from './EventChecklistListPage.module.css';

/**
 * El listado de listas de evento.
 *
 * ─── Qué cambió ──────────────────────────────────────────────────────────────
 * · Tiene encabezado. La pantalla arrancaba directamente en las tarjetas: lo
 *   único que decía dónde estabas era el sidebar.
 * · Se pueden buscar. `useEventChecklists` ya soportaba el filtro por nombre
 *   —lee `?name=` de la URL— pero no había con qué escribirlo.
 * · "Nueva lista" es un botón del encabezado y no una tarjeta fantasma al final
 *   de la grilla.
 * · La grilla aprovecha el ancho. `ListCardsContainer` fijaba las columnas en
 *   `minmax(250px, 300px)` con `justify-content: center`: en un monitor ancho
 *   dejaba una columna angosta en el medio y el resto vacío.
 * · Hay esqueleto de carga y estado vacío. El `SkeletonLoader` recibía un
 *   `<div/>`, así que mientras cargaba la pantalla quedaba en blanco.
 */
export const EventChecklistListPage = () => {
    const [eventChecklists, loading] = useEventChecklists();
    const [removeEventChecklist, removing] = useRemoveEventChecklist();
    const [isAdmin] = useIsAdmin();

    const [search, setSearch] = useState('');
    const [toRemove, setToRemove] = useState<EventChecklist | undefined>(undefined);

    /* Son pocas y vienen enteras en un pedido: el filtro es local. */
    const filtered = useMemo(() => {
        const query = search.trim().toLowerCase();
        if (!query) return eventChecklists as EventChecklist[];
        return (eventChecklists as EventChecklist[]).filter((checklist) =>
            checklist.name.toLowerCase().includes(query) ||
            (checklist.key ?? '').toLowerCase().includes(query));
    }, [eventChecklists, search]);

    const confirmRemove = async () => {
        if (!toRemove) return;
        await removeEventChecklist(toRemove._id as string);
        setToRemove(undefined);
    };

    return (
        <PageContainer rhythm={'none'} className={styles.page}>
            <PageHeaderBar>
                <PageHeaderRow align={'end'}>
                    <PageHeaderTitle title={'Event checklists'}
                                     subtitle={loading
                                         ? 'Cargando…'
                                         : `${filtered.length} ${filtered.length === 1 ? 'lista' : 'listas'}`}/>
                    <div className={styles.headerActions}>
                        <SearchField value={search}
                                     onChange={setSearch}
                                     placeholder={'Buscar por nombre…'}
                                     width={240}/>
                        <LinkButton to={'/go/event-checklist/nuevo'}
                                    variant={'solid'}
                                    intent={'brand'}
                                    iconStart={<FontAwesomeIcon icon={faPlus}/>}>
                            Nueva lista
                        </LinkButton>
                    </div>
                </PageHeaderRow>
            </PageHeaderBar>

            <div className={styles.body}>
                <SkeletonLoader loading={loading} skeleton={<EventChecklistsSkeleton/>}>
                    {filtered.length === 0 ? (
                        <EmptyState title={search ? 'Ninguna lista coincide' : 'Todavía no hay listas de evento'}
                                    description={search
                                        ? 'Probá con otro nombre.'
                                        : 'Una lista junta los pokémon de un evento para ir marcándolos.'}
                                    variant={search ? 'plain' : 'dashed'}
                                    headingLevel={2}
                                    action={search
                                        ? <Button variant={'outline'} onClick={() => setSearch('')}>Ver todas</Button>
                                        : <LinkButton to={'/go/event-checklist/nuevo'} variant={'solid'} intent={'brand'}>
                                            Crear la primera
                                        </LinkButton>}/>
                    ) : (
                        <AutoGrid minItemWidth={240} gap={'md'}>
                            {filtered.map((eventChecklist) => (
                                <EventChecklistCard key={eventChecklist._id ?? eventChecklist.key}
                                                    eventChecklist={eventChecklist}
                                                    detailsUrl={`/go/event-checklist/${eventChecklist._id}`}
                                                    pokemonCount={getPokemonIds(eventChecklist).length}
                                                    canManage={isAdmin}
                                                    onEdit={() => history.push(`/go/event-checklist/${eventChecklist._id}/editar`)}
                                                    onRemove={() => setToRemove(eventChecklist)}/>
                            ))}
                        </AutoGrid>
                    )}
                </SkeletonLoader>
            </div>

            <Modal open={!!toRemove}
                   onClose={() => setToRemove(undefined)}
                   title={'Eliminar lista'}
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
                    Se va a eliminar <b>{toRemove?.name}</b> y el progreso que tengas cargado adentro.
                </Text>
            </Modal>
        </PageContainer>
    );
};
