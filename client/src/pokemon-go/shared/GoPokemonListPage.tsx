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
import {Pokemon} from '../../collections/collection.interface';
import {useAllPokemons} from '../../pokes/pokemon.hooks';
import {useIsAdmin} from '../../authentication/role/role.hooks';
import {displayPokemon} from '../../home/pokemon.utils';
import {GoPokemonCard} from './components/GoPokemonCard/GoPokemonCard';
import {GoPokemonsSkeleton} from './components/GoPokemonsSkeleton';
import styles from './GoPokemonListPage.module.css';

/** Lo mínimo que la pantalla necesita de un pokémon de dynamax o de sombra. */
export interface GoPokemonItem {
    _id?: string;
    id: number;
    number: number;
    name: string;
}

export interface GoPokemonListPageProps<T extends GoPokemonItem> {
    title: string;
    /** Cómo se nombra un item, en singular y plural: "dynamax" / "dynamaxs". */
    unit: [string, string];
    items: T[];
    loading: boolean;
    addUrl: string;
    addLabel: string;
    emptyDescription: string;
    onRemove: (id: string) => Promise<any>;
    /** Etiqueta opcional al pie de cada tarjeta. */
    badgeOf?: (item: T) => string | undefined;
}

/**
 * El listado de una de las colecciones de Pokémon GO (dynamax, sombra).
 *
 * ─── Por qué una sola pantalla para las dos ──────────────────────────────────
 * `DynamaxPokemonListPage` y `ShadowPokemonListPage` eran el mismo archivo con
 * dos nombres — mismo layout, mismo CSS, mismo filtro — y la diferencia se
 * reducía a tres textos y de qué hook salen los datos. Duplicado, cada arreglo
 * había que hacerlo dos veces, y en la práctica se hacía en uno solo.
 *
 * ─── Qué cambió ──────────────────────────────────────────────────────────────
 * · Tiene `<h1>`. El título era un `Text size="xlg"`.
 * · "Agregar" es un botón del encabezado y no una tarjeta fantasma al final de
 *   la grilla.
 * · La grilla es responsive. `GridContainer columns={4}` fijaba cuatro columnas
 *   en cualquier ancho: en un teléfono quedaban cuatro tarjetas de 80px.
 * · Hay esqueleto de carga y estado vacío. El `SkeletonLoader` recibía un
 *   `<div/>`, así que la pantalla quedaba en blanco mientras cargaba.
 * · Eliminar se confirma en un diálogo, como en el resto de la app.
 */
export const GoPokemonListPage = <T extends GoPokemonItem>({
                                                               title,
                                                               unit,
                                                               items,
                                                               loading,
                                                               addUrl,
                                                               addLabel,
                                                               emptyDescription,
                                                               onRemove,
                                                               badgeOf,
                                                           }: GoPokemonListPageProps<T>) => {
    const [pokemons] = useAllPokemons();
    const [isAdmin] = useIsAdmin();

    const [search, setSearch] = useState('');
    const [toRemove, setToRemove] = useState<T | undefined>(undefined);
    const [removing, setRemoving] = useState(false);

    /* El sprite no viene con el item: hay que cruzarlo contra el catálogo. Con un
       mapa se hace una vez y no una búsqueda lineal por tarjeta. */
    const spritesById = useMemo(() => {
        const map = new Map<string, string | undefined>();
        (pokemons as Pokemon[]).forEach((pokemon) => map.set(String(pokemon.id), pokemon.image?.normal));
        return map;
    }, [pokemons]);

    const filtered = useMemo(() => {
        const query = search.trim().toLowerCase();
        if (!query) return items;
        return items.filter((item) =>
            item.name.toLowerCase().includes(query) || String(item.number) === query);
    }, [items, search]);

    const confirmRemove = async () => {
        if (!toRemove) return;
        setRemoving(true);
        try {
            await onRemove(toRemove._id as string);
            setToRemove(undefined);
        } finally {
            setRemoving(false);
        }
    };

    return (
        <PageContainer rhythm={'none'} className={styles.page}>
            <PageHeaderBar>
                <PageHeaderRow align={'end'}>
                    <PageHeaderTitle title={title}
                                     subtitle={loading
                                         ? 'Cargando…'
                                         : `${filtered.length} ${filtered.length === 1 ? unit[0] : unit[1]}`}/>
                    <div className={styles.headerActions}>
                        <SearchField value={search}
                                     onChange={setSearch}
                                     placeholder={'Buscar por nombre o número…'}
                                     width={240}/>
                        {isAdmin && (
                            <LinkButton to={addUrl}
                                        variant={'solid'}
                                        intent={'brand'}
                                        iconStart={<FontAwesomeIcon icon={faPlus}/>}>
                                {addLabel}
                            </LinkButton>
                        )}
                    </div>
                </PageHeaderRow>
            </PageHeaderBar>

            <div className={styles.body}>
                <SkeletonLoader loading={loading} skeleton={<GoPokemonsSkeleton/>}>
                    {filtered.length === 0 ? (
                        <EmptyState title={search ? 'Ninguno coincide' : `Todavía no hay ${unit[1]}`}
                                    description={search ? 'Probá con otro nombre o con el número.' : emptyDescription}
                                    variant={search ? 'plain' : 'dashed'}
                                    headingLevel={2}
                                    action={search
                                        ? <Button variant={'outline'} onClick={() => setSearch('')}>Ver todos</Button>
                                        : isAdmin
                                            ? <LinkButton to={addUrl} variant={'solid'} intent={'brand'}>{addLabel}</LinkButton>
                                            : undefined}/>
                    ) : (
                        <AutoGrid minItemWidth={180} gap={'md'}>
                            {filtered.map((item) => (
                                <GoPokemonCard key={item._id ?? item.id}
                                               number={item.number}
                                               name={item.name}
                                               sprite={spritesById.get(String(item.id))}
                                               badge={badgeOf?.(item)}
                                               canManage={isAdmin}
                                               onRemove={() => setToRemove(item)}/>
                            ))}
                        </AutoGrid>
                    )}
                </SkeletonLoader>
            </div>

            <Modal open={!!toRemove}
                   onClose={() => setToRemove(undefined)}
                   title={`Eliminar ${unit[0]}`}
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
                    Se va a quitar <b>{toRemove ? displayPokemon(toRemove) : ''}</b> de la lista.
                </Text>
            </Modal>
        </PageContainer>
    );
};
