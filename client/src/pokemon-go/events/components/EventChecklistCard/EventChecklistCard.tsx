import {Card, Heading, IconButton, Menu, Text} from '@consus/react-ui';
import {faEllipsis} from '@fortawesome/free-solid-svg-icons';
import {Link} from 'react-router-dom';
import {EventChecklist} from '../../eventChecklists/eventChecklist.interface';
import styles from './EventChecklistCard.module.css';

export interface EventChecklistCardProps {
    eventChecklist: EventChecklist;
    detailsUrl: string;
    /** Cuántos pokémon tiene la lista, sumando todas sus secciones. */
    pokemonCount?: number;
    /** Sin permisos de admin la tarjeta es sólo de lectura. */
    canManage?: boolean;
    onEdit: () => void;
    onRemove: () => void;
}

/**
 * Una lista de evento en el listado.
 *
 * ─── Por qué el nombre es el enlace y no la tarjeta ──────────────────────────
 * La tarjeta se pintaba entera al pasar el mouse y tenía `cursor: pointer`, pero
 * lo único clickeable era el `<a>` del texto: el área que prometía era mucho más
 * grande que la que respondía. Ahora el enlace se estira sobre toda la tarjeta
 * con un pseudo-elemento, así que lo que se ve es lo que se toca.
 *
 * ─── Por qué las acciones están en un menú ───────────────────────────────────
 * Editar era un `<button>` metido adentro de un `<a>` —HTML inválido— dentro de
 * un panel absoluto en la esquina. Eliminar directamente no existía en esta
 * pantalla: había que entrar al detalle.
 */
export const EventChecklistCard = ({
                                       eventChecklist,
                                       detailsUrl,
                                       pokemonCount,
                                       canManage = false,
                                       onEdit,
                                       onRemove,
                                   }: EventChecklistCardProps) => (
    <Card as={'article'} interactive={true} className={styles.card}>
        <div className={styles.head}>
            <Heading level={2} size={'sm'} lines={2} className={styles.title}>
                <Link className={styles.link} to={detailsUrl}>{eventChecklist.name}</Link>
            </Heading>

            {canManage && (
                <Menu label={`Acciones de ${eventChecklist.name}`}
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
                                      aria-label={`Acciones de ${eventChecklist.name}`}/>
                      )}/>
            )}
        </div>

        {/* El identificador es con lo que se guarda el progreso de cada usuario
            (`useUserEventChecklist` busca por `key`), así que se muestra. */}
        <Text size={'xs'} color={'fade'} lines={1}>{eventChecklist.key}</Text>

        <div className={styles.foot}>
            <Text size={'sm'} color={'muted'}>
                {pokemonCount} {pokemonCount === 1 ? 'pokémon' : 'pokémon'}
            </Text>
        </div>
    </Card>
);
