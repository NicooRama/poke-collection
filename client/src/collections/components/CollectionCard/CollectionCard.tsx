import {Badge, Card, Heading, IconButton, Menu, Text} from '@consus/react-ui';
import {faEllipsis} from '@fortawesome/free-solid-svg-icons';
import {Link} from 'react-router-dom';
import {Collection} from '../../collection.interface';
import styles from './CollectionCard.module.css';

export interface CollectionCardProps {
    collection: Collection;
    onEdit: () => void;
    onRemove: () => void;
}

/** De qué se trata la colección, en una palabra. */
const kindOf = (collection: Collection) => {
    if (collection.type === 'dynamax') return {label: 'Dynamax', intent: 'info' as const};
    if (collection.type === 'shadow') return {label: 'Shadow', intent: 'neutral' as const};
    if (collection.pokemonIds?.length) return {label: `Personalizada · ${collection.pokemonIds.length}`, intent: 'brand' as const};
    if (collection.pokedexId) return {label: 'Pokédex', intent: 'brand' as const};
    return {label: `${collection.generation}ª generación`, intent: 'neutral' as const};
};

/**
 * Una colección en el listado.
 *
 * ─── Por qué las acciones están en un menú ───────────────────────────────────
 * Editar y eliminar vivían en un panel que aparecía con el hover del mouse
 * (`InteractiveButtonsPanel`). En un teléfono no hay hover: la única forma de
 * llegar a ellas era no existir. Un botón de "⋯" siempre visible se toca igual
 * en las dos, y el `Menu` de la librería trae el teclado y el ARIA resueltos.
 *
 * ─── Por qué el título es un `<a>` y no la tarjeta entera ────────────────────
 * `Card interactive` tiñe el borde al pasar por encima, pero no navega: si la
 * tarjeta fuera un `div` con `onClick`, no se podría abrir en otra pestaña, no
 * la vería el buscador y no la alcanzaría el teclado. El enlace se estira sobre
 * toda la tarjeta con un pseudo-elemento (ver el CSS), así que el área
 * clickeable sigue siendo la tarjeta completa — menos el menú, que queda por
 * encima.
 *
 * ─── Por qué NO usa `padding="none"` + `clip` + `CardSection` ────────────────
 * Ese armado es más lindo —el pie del tipo de colección con su propio fondo,
 * cortado al radio— pero `clip` es `overflow: hidden`, y el panel del `Menu` es
 * un `position: absolute` sin portal: el recorte se lo comía. Quedaba media
 * lista de acciones metida adentro de la tarjeta, tapando el contenido.
 *
 * Con una tarjeta normal el panel se despliega por encima de lo que tenga
 * debajo, que es lo que un menú tiene que hacer.
 */
export const CollectionCard = ({collection, onEdit, onRemove}: CollectionCardProps) => {
    const kind = kindOf(collection);

    return (
        <Card as={'article'} interactive={true} className={styles.card}>
            <div className={styles.head}>
                <Heading level={2} size={'sm'} lines={2} className={styles.title}>
                    <Link className={styles.link} to={`/colecciones/${collection._id}`}>{collection.name}</Link>
                </Heading>
                <Menu label={`Acciones de ${collection.name}`}
                      align={'end'}
                      className={styles.menu}
                      items={[
                          {id: 'edit', label: 'Editar', onSelect: onEdit},
                          {id: 'remove', label: 'Eliminar', onSelect: onRemove, destructive: true},
                      ]}
                      trigger={(triggerProps) => (
                          <IconButton {...triggerProps}
                                      icon={faEllipsis}
                                      variant={'ghost'}
                                      intent={'neutral'}
                                      mini={true}
                                      circle={true}
                                      className={styles.menuButton}
                                      aria-label={`Acciones de ${collection.name}`}/>
                      )}/>
            </div>

            {!!collection.description && (
                <Text size={'sm'} color={'muted'} lines={3}>{collection.description}</Text>
            )}

            {/* `margin-top: auto` en el CSS: el tipo queda al pie aunque las
                descripciones midan distinto, así la fila se lee en horizontal. */}
            <div className={styles.foot}>
                <Badge intent={kind.intent} variant={'soft'} size={'sm'}>{kind.label}</Badge>
            </div>
        </Card>
    );
};
