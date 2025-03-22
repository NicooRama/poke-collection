import { FieldArray, getIn } from "formik"
import styled from "styled-components"
import { PokemonsTypehead } from "../../../../../core/components/PokemonsTypehead/PokemonsTypehead"
import { EventPokemonFormCard } from "../../../components/EventPokemonFormCard/EventPokemonFormCard"
import { FlexContainer } from "@consus/react-ui"
import { newEventPokemon } from "../../../eventChecklists/eventChecklist.utils"
import { Pokemon } from "../../../../../collections/collection.interface"

const EventPokemonFormCardsContainer = styled.div`
    display: grid;
        grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
    gap: ${({ theme }: any) => theme.spacing.sm}px;
`

const PokemonsTypeheadContainer = styled.div`
    display: grid;
    grid-template-columns: auto 1fr;
    gap: ${({ theme }: any) => theme.spacing.sm}px;
    
    #pokemon {
        z-index: 2;
    }
`

const SectionIcon = styled.img`
    width: 40px;
    height: 40px;
    object-fit: contain;
`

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
        console.log(name, pokemonAccessor)
    return <FieldArray name={name} {...props}>
        {({ form, push, remove }) => (
            <FlexContainer direction={'column'}>
                <PokemonsTypeheadContainer>
                    <SectionIcon src={icon} alt="Section Icon" />
                    <PokemonsTypehead pokemons={pokemons} onSelectPokemon={(pokemon) => push(pokemonGenerator(pokemon))} />
                </PokemonsTypeheadContainer>
                {getIn(form.values, name) && getIn(form.values, name).length > 0 && (
                    <EventPokemonFormCardsContainer>
                        {getIn(form.values, name).map((value, index) => {
                            console.log(value);
                            return (
                                <EventPokemonFormCard key={index} name={`${name}.${index}.${pokemonAccessor}`}
                                    eventPokemon={pokemonAccessor ? value[pokemonAccessor] : value}
                                    onRemove={() => remove(index)}
                                >
                                    {children && children({ index })}
                                </EventPokemonFormCard>
                            )
                        })}
                    </EventPokemonFormCardsContainer>
                )}
            </FlexContainer>
        )}
    </FieldArray>
}
