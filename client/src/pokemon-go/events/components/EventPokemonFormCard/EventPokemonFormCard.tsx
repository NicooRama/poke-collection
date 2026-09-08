import {ReactNode} from 'react';
import {Card, IconButton, Text} from '@consus/react-ui';
import {faTrash} from '@fortawesome/free-solid-svg-icons';
import {FormCheckbox, FormInput} from '@consus/react-forms';
import {formatName, getPokemonImage} from '../../../../pokes/pokemon.utils';
import {PokemonImage} from '../../../../pokes/components/PokemonImage/PokemonImage';
import {EventPokemon} from '../../eventChecklists/eventChecklist.interface';
import styles from './EventPokemonFormCard.module.css';

export interface EventPokemonFormCardProps {
    eventPokemon: EventPokemon;
    onRemove: () => void;
    name: string;
    children?: ReactNode;
}

/**
 * Un pokémon dentro de un bloque del formulario.
 *
 * ─── Por qué el borrar no aparece con el hover ───────────────────────────────
 * Era un `InteractiveRemoveButton` del shim: se dibujaba en la esquina y sólo se
 * veía al pasar el mouse. En un teléfono no hay hover, así que sacar un pokémon
 * de la lista era imposible. Ahora el botón está siempre y dice a quién saca.
 */
export const EventPokemonFormCard = ({eventPokemon, name, onRemove, children}: EventPokemonFormCardProps) => {
    const baseName = name.endsWith('.') ? name.slice(0, -1) : name;
    const getName = (key: string) => `${baseName}.${key}`;
    const displayName = formatName(eventPokemon.pokemon?.name || '');

    return (
        <Card as={'article'} data-testid={'event-pokemon-form-card'} className={styles.card}>
            <IconButton type={'button'}
                        icon={faTrash}
                        variant={'ghost'}
                        intent={'danger'}
                        mini={true}
                        className={styles.remove}
                        aria-label={`Quitar ${displayName || 'este pokémon'}`}
                        onClick={onRemove}/>

            <PokemonImage src={getPokemonImage(eventPokemon.pokemon!)}
                          alt={eventPokemon.pokemon?.name || ''}
                          size={'small'}/>

            <Text size={'xs'} textAlign={'center'}>{displayName}</Text>

            <FormInput className={styles.input} name={getName('description')} placeholder={'Descripción'}/>

            {children}

            <div className={styles.checks}>
                <FormCheckbox name={getName('shinyAvailable')} label={'Shiny disponible'}/>
                <FormCheckbox name={getName('shinyBoost')} label={'Shiny boost'}/>
            </div>
        </Card>
    );
};
