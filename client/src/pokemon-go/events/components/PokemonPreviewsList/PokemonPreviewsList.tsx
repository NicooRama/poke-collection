import { PokemonPreviewImage } from '../PokemonPreviewImage/PokemonPreviewImage';
import { EventPokemon } from '../../eventChecklists/eventChecklist.interface';
import { Text } from '@consus/react-ui';
import { Tooltip } from 'react-tooltip';
import ReactDOMServer from 'react-dom/server';
import styles from './PokemonPreviewsList.module.css';
import {cx} from '../../../../shared/styles/cx';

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
    return (<div data-testid={"pokemon-previews-list"}
        {...props} className={cx(styles.container, (props as {className?: string}).className)}>
        {
            eventPokemons.slice(0, maxPokemonsToShow).map((pokemon: EventPokemon) => (
                <PokemonPreviewImage key={pokemon.id} id={pokemon.id} />
            ))
        }
        {eventPokemons.length > maxPokemonsToShow && (
            <>
                <div className={cx(styles.morePokemonsIndicator, 'preview-image')}
                    data-tooltip-id="more-pokemons-indicator-tooltip"
                >
                    <Text size={'lg'} textAlign={'center'} color='fade'>+{eventPokemons.length - maxPokemonsToShow}</Text>
                </div>
                <Tooltip id="more-pokemons-indicator-tooltip"
                    //@ts-ignore
                    content={tooltipContent}
                />
            </>
        )}
    </div>)
};
