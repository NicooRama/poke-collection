

import styled from 'styled-components';
import { Pokemon } from '../../../../../collections/collection.interface';
import { PokemonCardsContainer } from '../../../../../core/components/PokemonCardsContainer/PokemonsCardsContainer';
import { PokemonCard } from '../../../../../pokes/components/PokemonCard/PokemonCard';
import { EventPokemon } from '../../../eventChecklists/eventChecklist.interface';
import { Tooltip } from 'react-tooltip';
import { displayPokemon } from '../../../../../home/pokemon.utils';
import { EventCheckPokemonCard } from '../../../components/EventCheckPokemonCard/EventCheckPokemonCard';
import { UserEventPokemon } from '../../../eventChecklists/userEventChecklist.interface';

export const StyledPokemonCardsContainer = styled(PokemonCardsContainer)`
    justify-content: flex-start;
`

const StyledPokemonCard = styled(PokemonCard)`
    margin: 0;
    padding: 0;

    &:hover {
        opacity: 1;
        background-color: inherit;
    }
`

const PokemonCardItem = ({ pokemon, eventPokemon, ...props }: { pokemon: Pokemon, eventPokemon: EventPokemon }) => {
    return (
        <EventCheckPokemonCard userPokemon={{
            id: eventPokemon.id,
            quantity: 0,
            desiredQuantity: 0,
            status: 'pending',
            description: eventPokemon.description,
        }} onUpdateUserPoke={async () => {}} loading={false} pokemon={pokemon} eventPokemon={eventPokemon} {...props} />
    )
}

export interface PokemonEventListProps {
    eventPokemons: EventPokemon[];
    pokemons: Pokemon[];
    "data-testid"?: string;
}

export const PokemonEventList = ({ eventPokemons, pokemons, ...props }: PokemonEventListProps) => {
    return (
        <StyledPokemonCardsContainer {...props}>
            {eventPokemons.map((eventPokemon, index) => {
                // @ts-ignore
                const pokemon = pokemons.find(p => p.id == eventPokemon.id);
                if (!pokemon) return null;
                return (
                    <>
                        <PokemonCardItem pokemon={pokemon}
                            eventPokemon={eventPokemon}
                            data-tooltip-id={`pokemon-${eventPokemon.id}-${index}`}
                        />
                        <Tooltip id={`pokemon-${eventPokemon.id}-${index}`}
                            //@ts-ignore
                            content={displayPokemon(pokemon)}
                        />
                    </>
                )
            })}
        </StyledPokemonCardsContainer>
    )
};
