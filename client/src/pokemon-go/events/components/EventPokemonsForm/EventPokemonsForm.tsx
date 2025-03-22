

import { FlexContainer, Text } from '@consus/react-ui';
import { FieldArray, getIn } from 'formik';
import styled from 'styled-components';
import { Pokemon } from "../../../../collections/collection.interface";
import { PokemonsTypehead } from '../../../../core/components/PokemonsTypehead/PokemonsTypehead';
import { newEventPokemon } from "../../eventChecklists/eventChecklist.utils";
import { EventPokemonFormCard } from "../EventPokemonFormCard/EventPokemonFormCard";

const EventPokemonFormCardsContainer = styled.div`
    display: grid;
        grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
    gap: ${({theme}: any) => theme.spacing.sm}px;
`

const PokemonsTypeheadContainer = styled.div`
    display: flex;
    flex-direction: column;
    gap: ${({theme}: any) => theme.spacing.xxs}px;
    
    #pokemon {
        z-index: 2;
    }
`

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
                    <PokemonsTypeheadContainer>
                        <Text size={'sm'}>Pokemons</Text>
                        <PokemonsTypehead
                            pokemons={pokemons}
                            onSelectPokemon={(pokemon) => push(newEventPokemon(pokemon))}
                        />
                    </PokemonsTypeheadContainer>
                    <EventPokemonFormCardsContainer>
                        {getIn(form.values, name).map((value, index) => (
                            <EventPokemonFormCard key={index} name={`${name}.${index}`}
                                                  eventPokemon={value}
                                                  onRemove={() => remove(index)}
                            />
                        ))}
                    </EventPokemonFormCardsContainer>
                </FlexContainer>
            )}
        </FieldArray>
    )
};