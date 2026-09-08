import {Badge, Card, Heading, IconButton, Menu, Text} from '@consus/react-ui';
import {faEllipsis} from '@fortawesome/free-solid-svg-icons';
import {displayPokemon} from '../../../../home/pokemon.utils';
import {PokemonImage} from '../../../../pokes/components/PokemonImage/PokemonImage';
import styles from './GoPokemonCard.module.css';

export interface GoPokemonCardProps {
    number: number;
    name: string;
    sprite?: string;
    /** Una etiqueta extra al pie: el tipo de dynamax, por ejemplo. */
    badge?: string;
    /** Sin permisos de admin la tarjeta es sólo de lectura. */
    canManage?: boolean;
    onRemove: () => void;
}

/**
 * Un pokémon de una de las listas de Pokémon GO (dynamax, sombra).
 *
 * ─── Por qué es una sola tarjeta para las dos pantallas ──────────────────────
 * `DynamaxPokemonCard` y `ShadowPokemonCard` eran el mismo archivo con dos
 * nombres: mismo layout, mismo CSS, mismas acciones. La única diferencia real es
 * que la de dynamax muestra si es dynamax o gigantamax, y eso entra como una
 * prop opcional.
 *
 * ─── Por qué no hay botón de editar ──────────────────────────────────────────
 * Lo había, y apuntaba a `/go/dynamax/:id/editar` — una ruta que NO está
 * registrada (el archivo de rutas dice "Edit page route could be added here
 * later"). Tocarlo navegaba a una URL que no existe. Un botón que no lleva a
 * ningún lado es peor que no tenerlo; cuando la pantalla de edición exista, se
 * agrega la acción al menú.
 *
 * ─── Por qué las acciones están en un menú ───────────────────────────────────
 * Vivían en un panel con `opacity: 0` que sólo aparecía con el `:hover` del
 * mouse. En un teléfono no hay hover: eliminar era imposible.
 */
export const GoPokemonCard = ({number, name, sprite, badge, canManage = false, onRemove}: GoPokemonCardProps) => {
    const display = displayPokemon({name});

    return (
        <Card as={'article'} className={styles.card}>
            {canManage && (
                <Menu label={`Acciones de ${display}`}
                      align={'end'}
                      className={styles.menu}
                      items={[{id: 'remove', label: 'Eliminar', onSelect: onRemove, destructive: true}]}
                      trigger={(triggerProps) => (
                          <IconButton {...triggerProps}
                                      icon={faEllipsis}
                                      variant={'ghost'}
                                      intent={'neutral'}
                                      mini={true}
                                      circle={true}
                                      className={styles.menuButton}
                                      aria-label={`Acciones de ${display}`}/>
                      )}/>
            )}

            <PokemonImage src={sprite} alt={display}/>

            <Heading level={2} size={'sm'} lines={2} className={styles.name}>{display}</Heading>

            <div className={styles.foot}>
                <Text size={'xs'} color={'muted'}>#{number}</Text>
                {!!badge && <Badge intent={'neutral'} variant={'soft'} size={'sm'}>{badge}</Badge>}
            </div>
        </Card>
    );
};
