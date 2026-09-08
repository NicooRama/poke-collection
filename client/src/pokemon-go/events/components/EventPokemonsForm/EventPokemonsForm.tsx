import {FieldArray, getIn} from 'formik';
import {Overline, Text} from '@consus/react-ui';
import {Pokemon} from '../../../../collections/collection.interface';
import {PokemonsTypehead} from '../../../../core/components/PokemonsTypehead/PokemonsTypehead';
import {newEventPokemon} from '../../eventChecklists/eventChecklist.utils';
import {EventPokemonFormCard} from '../EventPokemonFormCard/EventPokemonFormCard';
import styles from './EventPokemonsForm.module.css';

export interface EventPokemonsFormProps {
    name: string;
    pokemons: Pokemon[];
}

/**
 * Los pokémon de un bloque: se agregan desde el buscador y cada uno queda como
 * una tarjeta con sus opciones.
 *
 * El rótulo dice cuántos van. Era un `Text` que decía "Pokemons" y nada más, así
 * que con la lista larga había que contarlos a ojo.
 */
export const EventPokemonsForm = ({pokemons, name}: EventPokemonsFormProps) => (
    <FieldArray name={name}>
        {({form, push, remove}) => {
            const values = getIn(form.values, name) ?? [];
            return (
                <div className={styles.container}>
                    <div className={styles.search}>
                        <Overline>Pokémon ({values.length})</Overline>
                        <PokemonsTypehead pokemons={pokemons}
                                          label={''}
                                          placeholder={'Escribí un nombre o un número para agregar…'}
                                          onSelectPokemon={(pokemon) => push(newEventPokemon(pokemon))}/>
                    </div>

                    {values.length === 0 ? (
                        <Text size={'xs'} color={'fade'}>Todavía no agregaste ninguno.</Text>
                    ) : (
                        <div className={styles.cards}>
                            {values.map((value: any, index: number) => (
                                <EventPokemonFormCard key={`${value.id}-${index}`}
                                                      name={`${name}.${index}`}
                                                      eventPokemon={value}
                                                      onRemove={() => remove(index)}/>
                            ))}
                        </div>
                    )}
                </div>
            );
        }}
    </FieldArray>
);
