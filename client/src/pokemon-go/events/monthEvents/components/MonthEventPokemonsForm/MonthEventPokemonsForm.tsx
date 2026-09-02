import { FieldArray, getIn } from "formik"
import { PokemonsTypehead } from "../../../../../core/components/PokemonsTypehead/PokemonsTypehead"
import { EventPokemonFormCard } from "../../../components/EventPokemonFormCard/EventPokemonFormCard"
import { FlexContainer } from "@consus/react-ui"
import { newEventPokemon } from "../../../eventChecklists/eventChecklist.utils"
import { Pokemon } from "../../../../../collections/collection.interface"
import styles from './MonthEventPokemonsForm.module.css';

interface MonthEventPokemonsFormProps {
    name: string;
    icon: string;
    children?: ({ index }: { index: number }) => React.ReactNode;
    pokemons: Pokemon[];
    pokemonGenerator?: (pokemon: Pokemon) => any;
    pokemonAccessor?: string;
}

export const MonthEventPokemonsForm = ({ name, 
    icon, 
    children, 
    pokemons, 
    pokemonGenerator = (pokemon: Pokemon) => ({pokemon: newEventPokemon(pokemon)}),
    pokemonAccessor = 'pokemon',
    ...props }: MonthEventPokemonsFormProps) => {
    return <FieldArray name={name} {...props}>
        {({ form, push, remove }) => (
            <FlexContainer direction={'column'}>
                <div className={styles.pokemonsTypeheadContainer}>
                    <img className={styles.sectionIcon} src={icon} alt="Section Icon" />
                    <PokemonsTypehead pokemons={pokemons} onSelectPokemon={(pokemon) => push(pokemonGenerator(pokemon))} />
                </div>
                {getIn(form.values, name) && getIn(form.values, name).length > 0 && (
                    <div className={styles.eventPokemonFormCardsContainer}>
                        {getIn(form.values, name).map((value, index) => {
                            return (
                                <EventPokemonFormCard key={index} name={`${name}.${index}.${pokemonAccessor}`}
                                    eventPokemon={pokemonAccessor ? value[pokemonAccessor] : value}
                                    onRemove={() => remove(index)}
                                >
                                    {children && children({ index })}
                                </EventPokemonFormCard>
                            )
                        })}
                    </div>
                )}
            </FlexContainer>
        )}
    </FieldArray>
}
