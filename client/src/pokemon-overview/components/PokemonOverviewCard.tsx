import {Badge, Card, Text} from '@consus/react-ui';
import {Link} from 'react-router-dom';
import {Pokemon, PokemonVariant} from '../../collections/collection.interface';
import {displayPokemon} from '../../home/pokemon.utils';
import {getPokemonImage} from '../../pokes/pokemon.utils';
import {PokemonImage} from '../../pokes/components/PokemonImage/PokemonImage';
import styles from './PokemonOverviewCard.module.css';

interface Props {
    pokemon: Pokemon;
    variant: PokemonVariant;
}

/**
 * Un pokémon de la grilla de Pokemon Overview.
 *
 * Es un enlace y no un botón: navega al detalle, así que tiene que poder
 * abrirse en otra pestaña. El enlace se estira sobre toda la tarjeta con un
 * pseudo-elemento, igual que en `PokedexCard`.
 */
export const PokemonOverviewCard = ({pokemon, variant}: Props) => (
    <Card as={'article'} interactive={true} className={styles.card}>
        <div className={styles.head}>
            <Text size={'xxs'} color={'muted'}>#{pokemon.id}</Text>
            <Badge intent={'neutral'} variant={'soft'} size={'sm'}>Gen {pokemon.generation}</Badge>
        </div>

        <PokemonImage src={getPokemonImage(pokemon, variant)} alt={''}/>

        <Text size={'sm'} weight={'semiBold'} align={'center'} lines={2}>
            <Link className={styles.link} to={`/pokemon-overview/${pokemon.id}${variant === 'shiny' ? '?variant=shiny' : ''}`}>
                {displayPokemon(pokemon)}
            </Link>
        </Text>
    </Card>
);
