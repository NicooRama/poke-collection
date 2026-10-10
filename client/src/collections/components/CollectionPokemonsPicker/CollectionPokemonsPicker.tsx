import {useMemo} from 'react';
import {FieldArray, getIn} from 'formik';
import {IconButton, Overline, Text} from '@consus/react-ui';
import {faXmark} from '@fortawesome/free-solid-svg-icons';
import {StrUtils} from '@consus/js-utils';
import {Pokemon} from '../../collection.interface';
import {PokemonsTypehead} from '../../../core/components/PokemonsTypehead/PokemonsTypehead';
import styles from './CollectionPokemonsPicker.module.css';

export interface CollectionPokemonsPickerProps {
    /** El campo del formulario: un array de ids de pokémon. */
    name: string;
    pokemons: Pokemon[];
}

/**
 * Los pokémon de una colección personalizada: se agregan desde el buscador y
 * cada uno queda como una ficha que se puede sacar.
 *
 * El formulario guarda sólo los ids —es lo que se persiste— y las fichas se
 * arman con el catálogo, así que al editar aparecen con su imagen y su nombre.
 * Elegir dos veces el mismo no lo duplica.
 */
export const CollectionPokemonsPicker = ({name, pokemons}: CollectionPokemonsPickerProps) => {
    const byId = useMemo(() => new Map(pokemons.map((pokemon) => [Number(pokemon.id), pokemon])), [pokemons]);

    return (
        <FieldArray name={name}>
            {({form, push, remove}) => {
                const ids: number[] = getIn(form.values, name) ?? [];
                const error = getIn(form.touched, name) && getIn(form.errors, name);
                return (
                    <div className={styles.container}>
                        <div className={styles.search}>
                            <Overline>Pokémon ({ids.length})</Overline>
                            <PokemonsTypehead pokemons={pokemons}
                                              id={'collection-pokemons'}
                                              label={''}
                                              placeholder={'Escribí un nombre o un número para agregar…'}
                                              onSelectPokemon={(pokemon) => {
                                                  if (!ids.includes(Number(pokemon.id))) push(Number(pokemon.id));
                                              }}/>
                        </div>

                        {ids.length === 0 ? (
                            <Text size={'xs'} color={'fade'}>Todavía no agregaste ninguno.</Text>
                        ) : (
                            <ul className={styles.list}>
                                {ids.map((id, index) => {
                                    const pokemon = byId.get(Number(id));
                                    const label = pokemon ? StrUtils.firstCapitalize(pokemon.name) : `#${id}`;
                                    return (
                                        <li key={id} className={styles.item}>
                                            {pokemon?.image?.normal && (
                                                <img className={styles.image} src={pokemon.image.normal} alt={''} loading={'lazy'}/>
                                            )}
                                            <Text size={'sm'} className={styles.name}>{label}</Text>
                                            <IconButton icon={faXmark}
                                                        variant={'ghost'}
                                                        intent={'neutral'}
                                                        mini={true}
                                                        aria-label={`Sacar ${label}`}
                                                        onClick={() => remove(index)}/>
                                        </li>
                                    );
                                })}
                            </ul>
                        )}

                        {typeof error === 'string' && <Text size={'xs'} intent={'danger'}>{error}</Text>}
                    </div>
                );
            }}
        </FieldArray>
    );
};
