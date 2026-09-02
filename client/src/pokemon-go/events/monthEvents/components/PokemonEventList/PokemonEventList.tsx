
import { Pokemon } from '../../../../../collections/collection.interface';
import { PokemonCardsContainer } from '../../../../../core/components/PokemonCardsContainer/PokemonsCardsContainer';
import { EventPokemon } from '../../../eventChecklists/eventChecklist.interface';
import { Tooltip } from 'react-tooltip';
import { displayPokemon } from '../../../../../home/pokemon.utils';
import { EventCheckPokemonCard } from '../../../components/EventCheckPokemonCard/EventCheckPokemonCard';
import {ComponentProps} from 'react';
import {cx} from '../../../../../shared/styles/cx';
import styles from './PokemonEventList.module.css';

export const StyledPokemonCardsContainer = ({className, ...props}: ComponentProps<typeof PokemonCardsContainer>) => (
    <PokemonCardsContainer {...props} className={cx(styles.styledPokemonCardsContainer, className)}/>
);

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
    className?: string;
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
