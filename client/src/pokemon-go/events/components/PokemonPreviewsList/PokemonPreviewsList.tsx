import styled from 'styled-components';
import { PokemonPreviewImage } from '../PokemonPreviewImage/PokemonPreviewImage';
import { EventPokemon } from '../../eventChecklists/eventChecklist.interface';
import { Text } from '@consus/react-ui';
import { Tooltip } from 'react-tooltip';
import ReactDOMServer from 'react-dom/server';

const Container = styled.div`
    display: flex;
    flex-direction: row;
    flex-wrap: wrap;
    gap: ${({ theme }: any) => theme.spacing.xs}px;

    .preview-image:not(:first-of-type) {
        margin-left: -20px;
    }
`

const MorePokemonsIndicator = styled.div`
        border: 1px solid ${({ theme }: any) => theme.colors.gray.dark};
    border-radius: 100%;
    background-color: white;
    width: 55px;
    height: 55px;   
    display: flex;
    align-items: center;
    justify-content: center;
`

export interface PokemonPreviewsListProps {
    eventPokemons: EventPokemon[],
    maxPokemonsToShow?: number,
    "data-testid"?: string;
}

export const PokemonPreviewsList = ({ eventPokemons, maxPokemonsToShow = 3, ...props }: PokemonPreviewsListProps) => {
    const tooltipContent = (
        <div>
            {eventPokemons.slice(maxPokemonsToShow).map((pokemon: EventPokemon) => <Text size='xs' color='white'>{pokemon.id}</Text>)}
        </div>
    )

    return (<Container data-testid={"pokemon-previews-list"}
        {...props}>
        {
            eventPokemons.slice(0, maxPokemonsToShow).map((pokemon: EventPokemon) => (
                <PokemonPreviewImage key={pokemon.id} id={pokemon.id} />
            ))
        }
        {eventPokemons.length > maxPokemonsToShow && (
            <>
                <MorePokemonsIndicator
                    data-tooltip-id="more-pokemons-indicator-tooltip"
                    className='preview-image'
                >
                    <Text size={'lg'} textAlign={'center'} color='fade'>+{eventPokemons.length - maxPokemonsToShow}</Text>
                </MorePokemonsIndicator>
                <Tooltip id="more-pokemons-indicator-tooltip"
                    //@ts-ignore
                    content={tooltipContent}
                />
            </>
        )}
    </Container>)
};
