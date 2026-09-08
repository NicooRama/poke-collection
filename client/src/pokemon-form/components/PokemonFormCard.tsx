import {Card, Heading, IconButton, Menu, Text} from '@consus/react-ui';
import {faEllipsis} from '@fortawesome/free-solid-svg-icons';
import {PokemonForm} from '../pokemonForm.interface';
import {displayPokemon} from '../../home/pokemon.utils';
import {PokemonImage} from '../../pokes/components/PokemonImage/PokemonImage';
import {PokemonVariant} from '../../collections/collection.interface';
import styles from './PokemonFormCard.module.css';

export interface PokemonFormCardProps {
    pokemonForm: PokemonForm;
    variant: PokemonVariant;
    /** Sin permisos de admin la tarjeta es sólo de lectura. */
    canManage?: boolean;
    onEdit: () => void;
    onRemove: () => void;
}

/**
 * Una forma de pokémon en la grilla.
 *
 * ─── Por qué las acciones están en un menú ───────────────────────────────────
 * Editar y eliminar vivían en un panel con `opacity: 0` que sólo aparecía con el
 * `:hover` del mouse. En un teléfono no hay hover: la única forma de llegar a
 * ellas era que no existieran. Encima el botón de editar era un `<button>`
 * metido adentro de un `<a>`, que no es HTML válido.
 *
 * ─── El encabezado ───────────────────────────────────────────────────────────
 * Era un solo `Text` con `#25 (3) - Pikachu Gmax`: tres datos distintos pegados
 * con puntuación y sin decir qué era cada uno. Ahora el nombre es el encabezado
 * y el número del pokémon y el orden bajan como metadato con su rótulo.
 */
export const PokemonFormCard = ({pokemonForm, variant, canManage = false, onEdit, onRemove}: PokemonFormCardProps) => {
    const name = displayPokemon(pokemonForm);

    return (
        <Card as={'article'} className={styles.card}>
            {canManage && (
                <Menu label={`Acciones de ${name}`}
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
                                      aria-label={`Acciones de ${name}`}/>
                      )}/>
            )}

            <PokemonImage src={pokemonForm.image?.[variant]} alt={name}/>

            <Heading level={2} size={'sm'} lines={2} className={styles.name}>{name}</Heading>

            <Text size={'xs'} color={'muted'} className={styles.meta}>
                {!!pokemonForm.pokemonId && <>#{pokemonForm.pokemonId}</>}
                {!!pokemonForm.pokemonId && pokemonForm.order != null && ' · '}
                {pokemonForm.order != null && <>orden {pokemonForm.order}</>}
            </Text>
        </Card>
    );
};
