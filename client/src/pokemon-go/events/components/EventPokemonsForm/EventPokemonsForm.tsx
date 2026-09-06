
import {Text} from "@consus/react-ui";
import {FlexContainer} from "../../../../lib/@consus/react-ui/legacy";
import { FieldArray, getIn } from 'formik';
import { Pokemon } from "../../../../collections/collection.interface";
import { PokemonsTypehead } from '../../../../core/components/PokemonsTypehead/PokemonsTypehead';
import { newEventPokemon } from "../../eventChecklists/eventChecklist.utils";
import { EventPokemonFormCard } from "../EventPokemonFormCard/EventPokemonFormCard";
import styles from './EventPokemonsForm.module.css';

export interface EventPokemonsFormProps {
    name: string;
    pokemons: Pokemon[];
    "data-testid"?: string;
}

export const EventPokemonsForm = ({pokemons, name, ...props}: EventPokemonsFormProps) => {
    return (
        <FieldArray name={name} {...props}>
            {({form, push, remove}) => (
                <FlexContainer direction={'column'}>
                    <div className={styles.pokemonsTypeheadContainer}>
                        <Text size={'sm'}>Pokemons</Text>
                        <PokemonsTypehead
                            pokemons={pokemons}
                            onSelectPokemon={(pokemon) => push(newEventPokemon(pokemon))}
                        />
                    </div>
                    <div className={styles.eventPokemonFormCardsContainer}>
                        {getIn(form.values, name).map((value, index) => (
                            <EventPokemonFormCard key={index} name={`${name}.${index}`}
                                                  eventPokemon={value}
                                                  onRemove={() => remove(index)}
                            />
                        ))}
                    </div>
                </FlexContainer>
            )}
        </FieldArray>
    )
};