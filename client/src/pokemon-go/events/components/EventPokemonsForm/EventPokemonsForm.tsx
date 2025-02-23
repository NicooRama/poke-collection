import React from 'react';


import styled from 'styled-components';
import {EventPokemonFormCard} from "../EventPokemonFormCard/EventPokemonFormCard";
import {FlexContainer, Text, Typeahead} from '@consus/react-ui';
import { FieldArray, getIn } from 'formik';
import {PokemonImage} from "../../../../pokes/components/PokemonImage/PokemonImage";
import {formatName, getPokemonImage} from "../../../../pokes/pokemon.utils";
import {Pokemon} from "../../../../collections/collection.interface";
import {Menu} from "react-bootstrap-typeahead";
import {newEventPokemon} from "../../eventChecklists/eventChecklist.utils";

const EventPokemonFormCardsContainer = styled.div`
    display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: ${({theme}: any) => theme.spacing.sm}px;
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
                    <Typeahead
                        label={"Pokemon"}
                        labelKey={'name'}
                        id="pokemon"
                        options={pokemons}
                        placeholder={'Escribi para buscar un pokemon...'}
                        renderMenu={(results: any[], menuProps: any) => (
                            <PokemonTypeaheadMenu results={results}
                                                  onClick={(pokemon) => push(newEventPokemon(pokemon))}  {...menuProps} />
                        )}
                    />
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

const PokemonTypeaheadMenu = ({results, loadMoreRef, onClick, ...props}: any) => {
    return <Menu {...props}>
        {results.map((pokemon: any) => {
            return <PokemonTypeaheadItem key={pokemon.id} pokemon={pokemon} onClick={() => onClick(pokemon)}/>
        })}
    </Menu>
}

const PokemonTypeaheadItemContainer = styled.div`
    display: grid;
    grid-template-columns: auto 1fr;
    gap: ${({theme}: any) => theme.spacing.sm}px;
    padding: ${({theme}: any) => theme.spacing.xs}px;
    align-items: center;

    &:hover {
        background-color: ${({theme}: any) => theme.colors.primary.lighten};
    }
`;


const PokemonTypeaheadItem = ({pokemon, onClick}: any) => {
    return (
        <PokemonTypeaheadItemContainer onClick={onClick}>
            <PokemonImage
                src={getPokemonImage(pokemon, 'normal')}
                alt={pokemon.name}
                size={'small'}
            />
            <Text size={'sm'}>{formatName(pokemon.name)}</Text>
        </PokemonTypeaheadItemContainer>
    );
}
