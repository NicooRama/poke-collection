import {Card, IconButton, Menu, Text} from '@consus/react-ui';
import {faEllipsis} from '@fortawesome/free-solid-svg-icons';
import {Link} from 'react-router-dom';
import {Pokeball} from '../pokeball.interface';
import {PokeballImage} from './PokeballImage';
import styles from './PokeballCard.module.css';

interface Props {
    pokeball: Pokeball;
    /** Es la que se está mirando en la columna del detalle. */
    active?: boolean;
    onEdit: () => void;
    onRemove: () => void;
}

/**
 * Una pokeball en el catálogo.
 *
 * ─── Por qué es un enlace ────────────────────────────────────────────────────
 * Era una `EntityListCard` con `onClick`, que navegaba por JS: no se podía abrir
 * en otra pestaña ni alcanzar por teclado. El enlace se estira sobre la fila con
 * un pseudo-elemento, así que se sigue tocando entera.
 *
 * ─── Por qué las acciones están en un menú ───────────────────────────────────
 * Eliminar era un botón fijo en la fila y editar sólo existía adentro del
 * detalle. Ahora las dos salen del mismo "⋯", y el borrado se confirma en un
 * diálogo (lo arma la página) en vez de un popover que se cerraba con un click
 * afuera sin dejar claro si había pasado algo.
 */
export const PokeballCard = ({pokeball, active = false, onEdit, onRemove}: Props) => (
    <Card as={'article'}
          interactive={true}
          padding={'sm'}
          data-active={active || undefined}
          className={styles.card}>
        <PokeballImage pokeball={pokeball} size={28}/>

        <div className={styles.text}>
            <Text size={'sm'} weight={'semiBold'} lines={1}>
                <Link className={styles.link}
                      to={`/pokeballs/${pokeball._id}`}
                      aria-current={active ? 'page' : undefined}>
                    {pokeball.name}
                </Link>
            </Text>
            {/* La clave es con lo que el resto de la app referencia la pokeball
                (ver `usePokeballsMap`), así que se muestra siempre. */}
            <Text size={'xs'} color={'fade'} lines={1}>{pokeball.key}</Text>
        </div>

        <Menu label={`Acciones de ${pokeball.name}`}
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
                              aria-label={`Acciones de ${pokeball.name}`}/>
              )}/>
    </Card>
);
