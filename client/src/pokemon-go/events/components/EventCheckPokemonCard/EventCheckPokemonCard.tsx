import {useCallback, useEffect, useState} from 'react';
import {Text, useDebounce} from '@consus/react-ui';
import {Pokemon} from '../../../../collections/collection.interface';
import {PokemonCard} from '../../../../pokes/components/PokemonCard/PokemonCard';
import {StockControls} from '../../eventChecklists/components/StockControls/StockControls';
import {EventPokemon} from '../../eventChecklists/eventChecklist.interface';
import {UserEventPokemon} from '../../eventChecklists/userEventChecklist.interface';
import {Status} from '../../../../groups/group.interface';
import {statusToDisplay} from '../../../../home/pokemon.utils';
import {formatName} from '../../../../pokes/pokemon.utils';
import styles from './EventCheckPokemonCard.module.css';

export interface EventCheckPokemonCardProps {
    pokemon: Pokemon;
    eventPokemon: EventPokemon;
    userPokemon: UserEventPokemon;
    onUpdateUserPoke: (userPoke: UserEventPokemon) => Promise<void>;
    loading: boolean;
}

/** El ciclo de estados al tocar la tarjeta: faltante → conseguido → en camino. */
const nextStatus = (current?: Status): Status => {
    if (!current || current === 'pending') return 'owned';
    if (current === 'owned') return 'shipped';
    return 'pending';
};

/**
 * Un pokémon del checklist: se toca para cambiar su estado y se le suma o resta
 * cantidad con los controles de abajo.
 *
 * ─── Qué cambió ──────────────────────────────────────────────────────────────
 * · El sprite es un `<button>`. Era un `PokemonCard` con `onClick` sobre un
 *   `div`: no lo alcanzaba el teclado y un lector no anunciaba ni que se podía
 *   activar ni en qué estado estaba. Ahora el botón dice en su nombre accesible
 *   el pokémon y su estado, así que el color deja de ser la única señal.
 * · La descripción no tapa el sprite. Estaba `position: absolute` a 35px del
 *   pie, encimada a la imagen y cortada si era larga; ahora tiene su renglón.
 */
export const EventCheckPokemonCard = ({
                                          pokemon,
                                          userPokemon,
                                          eventPokemon,
                                          onUpdateUserPoke,
                                          loading,
                                      }: EventCheckPokemonCardProps) => {
    const [quantity, setQuantity] = useState(userPokemon?.quantity ?? 0);
    const [debounceQuantity, setDebounceQuantity] = useDebounce<number>(quantity, 300);
    const [updating, setUpdating] = useState(false);

    useEffect(() => {
        if (!userPokemon) return;
        setQuantity(userPokemon.quantity);
        setDebounceQuantity(userPokemon.quantity);
    }, [userPokemon]);

    useEffect(() => {
        if (quantity !== userPokemon?.quantity) {
            setUpdating(true);
            onUpdateUserPoke({...userPokemon, quantity: debounceQuantity}).finally(() => setUpdating(false));
        }
    }, [debounceQuantity]);

    const handleStatusChange = useCallback(() => {
        setUpdating(true);
        onUpdateUserPoke({...userPokemon, status: nextStatus(userPokemon?.status)})
            .finally(() => setUpdating(false));
    }, [userPokemon]);

    const status = userPokemon?.status || 'pending';
    const name = pokemon ? formatName(pokemon.name) : eventPokemon.id;

    return (
        <div data-testid={'event-check-pokemon-card'} className={styles.container}>
            {pokemon ? (
                <button type={'button'}
                        className={styles.statusButton}
                        onClick={handleStatusChange}
                        aria-label={`${name}: ${statusToDisplay(status)}. Tocá para cambiar el estado.`}>
                    <PokemonCard className={styles.card}
                                 pokemon={{...pokemon, status}}
                                 size={'small'}/>
                </button>
            ) : (
                /* La lista puede referenciar un id que el backend de pokémon no
                   devolvió; mostrar el número es mejor que un hueco. */
                <div className={styles.missing}><Text size={'xs'}>#{eventPokemon.id}</Text></div>
            )}

            {!!eventPokemon.description && (
                <Text size={'xs'} color={'muted'} className={styles.description}>{eventPokemon.description}</Text>
            )}

            <StockControls className={styles.stock}
                           quantity={quantity}
                           onSubtractQuantity={() => setQuantity(quantity - 1)}
                           onAddQuantity={() => setQuantity(quantity + 1)}
                           showControls={true}
                           showQuantity={true}
                           canUpdate={true}
                           loading={updating || loading}/>
        </div>
    );
};
