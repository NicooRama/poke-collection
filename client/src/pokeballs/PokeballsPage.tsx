import {useMemo, useState} from 'react';
import {Link, useNavigate, useParams} from 'react-router-dom';
import {
    Button,
    Card,
    EmptyState,
    LinkButton,
    Modal,
    PageContainer,
    PageHeaderBar,
    PageHeaderRow,
    PageHeaderTitle,
    SearchField,
    SkeletonLoader,
    SkeletonSquare,
    Text,
} from '@consus/react-ui';
import {faArrowLeft, faPlus} from '@fortawesome/free-solid-svg-icons';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {Pokeball} from './pokeball.interface';
import {PokeballCard} from './components/PokeballCard';
import {PokeballForm} from './components/PokeballForm';
import {PokeballDetails} from './components/PokeballDetails';
import {PokeballListSkeleton} from './components/PokeballListSkeleton';
import {
    usePokeballs,
    useRemovePokeball,
    useSavePokeball,
    useSelectedPokeball,
    useUpdatePokeball,
} from './pokeball.hooks';
import styles from './PokeballsPage.module.css';

interface Props {
    formView?: boolean;
}

/**
 * El catálogo de pokeballs: la lista a la izquierda, el detalle o el formulario
 * a la derecha.
 *
 * ─── Qué cambió ──────────────────────────────────────────────────────────────
 * · Tiene encabezado. La pantalla arrancaba directamente en las dos columnas.
 * · "Nueva pokeball" es un botón del encabezado. Era una tarjeta fantasma
 *   inyectada como primer ítem de la lista (`[{type: 'form'}, ...pokeballs]`),
 *   así que entraba en la paginación y corría todo un lugar.
 * · La lista no se pagina de a 10. El catálogo entero viene en un pedido y son
 *   pocas: paginarlo escondía la mitad detrás de un control que no hacía falta.
 *   Con el buscador se llega antes a cualquiera.
 * · Aparece el "seleccioná una pokeball". Estaba escrito, pero la condición era
 *   `!switchToFormMode` sobre una FUNCIÓN —siempre truthy— así que la rama nunca
 *   se evaluaba: la columna derecha quedaba en blanco sin decir por qué.
 * · En mobile las dos columnas no se apilan. Con algo seleccionado se ve el
 *   detalle y un enlace para volver; sin nada seleccionado, la lista. Antes
 *   había que scrollear el catálogo entero para llegar al detalle.
 */
export const PokeballsPage = ({formView = false}: Props) => {
    const params = useParams<{id: string}>();
    const navigate = useNavigate();

    const [pokeballs, loading] = usePokeballs();
    const [savePokeball] = useSavePokeball();
    const [removePokeball, removing] = useRemovePokeball();
    const [updatePokeball] = useUpdatePokeball(true);
    const [selectedPokeball, loadingPokeball, pokeballError] = useSelectedPokeball(params.id ?? '');

    const [search, setSearch] = useState('');
    const [toRemove, setToRemove] = useState<Pokeball | undefined>(undefined);

    /* El catálogo viene entero en un pedido y son pocas: el filtro es local. */
    const filtered = useMemo(() => {
        const query = search.trim().toLowerCase();
        if (!query) return pokeballs;
        return pokeballs.filter((pokeball) =>
            pokeball.name.toLowerCase().includes(query) || pokeball.key.toLowerCase().includes(query));
    }, [pokeballs, search]);

    /* Qué mira la pantalla. En mobile decide cuál de las dos columnas se ve. */
    const pane = formView || params.id ? 'detail' : 'list';

    const handleSubmitForm = async (pokeball: Pokeball) => {
        /* Los dos hooks navegan al detalle en su `onSuccess`, así que acá no hay
           que volver a hacerlo. */
        if (!selectedPokeball) return void await savePokeball(pokeball);
        return void await updatePokeball(pokeball);
    };

    const confirmRemove = async () => {
        if (!toRemove) return;
        await removePokeball(toRemove._id as string);
        setToRemove(undefined);
        navigate('/pokeballs');
    };

    const renderDetail = () => {
        if (formView) {
            return (
                <PokeballForm pokeball={selectedPokeball}
                              onSubmit={handleSubmitForm}
                              cancelTo={selectedPokeball ? `/pokeballs/${selectedPokeball._id}` : '/pokeballs'}/>
            );
        }

        if (!params.id) {
            return (
                <EmptyState title={'Seleccioná una pokeball'}
                            description={'Elegí una del catálogo para ver su clave y su imagen.'}
                            headingLevel={2}
                            action={<LinkButton to={'/pokeballs/nuevo'} variant={'outline'}>Crear una nueva</LinkButton>}/>
            );
        }

        return (
            <SkeletonLoader loading={loadingPokeball} skeleton={<SkeletonSquare height={'320px !important'}/>}>
                {selectedPokeball ? (
                    <PokeballDetails pokeball={selectedPokeball}
                                     onEditClick={() => navigate(`/pokeballs/${selectedPokeball._id}/editar`)}
                                     onRemoveClick={() => setToRemove(selectedPokeball)}/>
                ) : pokeballError ? (
                    <EmptyState title={'No encontramos esa pokeball'}
                                description={'Puede que la hayas eliminado desde otra pestaña.'}
                                variant={'plain'}
                                headingLevel={2}
                                action={<LinkButton to={'/pokeballs'} variant={'outline'}>Volver al catálogo</LinkButton>}/>
                ) : (
                    <div/>
                )}
            </SkeletonLoader>
        );
    };

    return (
        <PageContainer rhythm={'none'} className={styles.page} data-pane={pane}>
            <PageHeaderBar>
                <PageHeaderRow align={'end'}>
                    <PageHeaderTitle title={'Pokeballs'}
                                     subtitle={loading
                                         ? 'Cargando…'
                                         : `${filtered.length} ${filtered.length === 1 ? 'pokeball' : 'pokeballs'}`}/>
                    <div className={styles.headerActions}>
                        {/* El buscador filtra el catálogo; en mobile con el detalle
                            abierto la lista no se ve, así que filtrarla no dice nada. */}
                        <div className={styles.search}>
                            <SearchField value={search}
                                         onChange={setSearch}
                                         placeholder={'Buscar por nombre o clave…'}
                                         width={240}/>
                        </div>
                        <LinkButton to={'/pokeballs/nuevo'}
                                    variant={'solid'}
                                    intent={'brand'}
                                    iconStart={<FontAwesomeIcon icon={faPlus}/>}>
                            Nueva pokeball
                        </LinkButton>
                    </div>
                </PageHeaderRow>
            </PageHeaderBar>

            <div className={styles.body}>
                <div className={styles.list}>
                    <SkeletonLoader loading={loading} skeleton={<PokeballListSkeleton/>}>
                        {filtered.length === 0 ? (
                            <EmptyState title={search ? 'Ninguna coincide' : 'El catálogo está vacío'}
                                        description={search ? 'Probá con otro nombre o clave.' : undefined}
                                        variant={search ? 'plain' : 'dashed'}
                                        headingLevel={2}
                                        action={search
                                            ? <Button variant={'outline'} onClick={() => setSearch('')}>Ver todas</Button>
                                            : <LinkButton to={'/pokeballs/nuevo'} variant={'outline'}>Crear la primera</LinkButton>}/>
                        ) : (
                            <ul className={styles.items}>
                                {filtered.map((pokeball) => (
                                    <li key={pokeball._id}>
                                        <PokeballCard pokeball={pokeball}
                                                      active={pokeball._id === params.id}
                                                      onEdit={() => navigate(`/pokeballs/${pokeball._id}/editar`)}
                                                      onRemove={() => setToRemove(pokeball)}/>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </SkeletonLoader>
                </div>

                <div className={styles.detail}>
                    {/* Sólo se ve en mobile, donde la lista está oculta: ver el CSS. */}
                    <Link className={styles.back} to={'/pokeballs'}>
                        <FontAwesomeIcon icon={faArrowLeft}/> Todas las pokeballs
                    </Link>
                    <Card>{renderDetail()}</Card>
                </div>
            </div>

            <Modal open={!!toRemove}
                   onClose={() => setToRemove(undefined)}
                   title={'Eliminar pokeball'}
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
                    Se va a eliminar <b>{toRemove?.name}</b> del catálogo. Los pokémon que la tengan asignada dejan de
                    mostrarla.
                </Text>
            </Modal>
        </PageContainer>
    );
};
