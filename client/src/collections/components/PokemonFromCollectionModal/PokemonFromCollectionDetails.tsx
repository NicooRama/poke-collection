import { Pokemon, EvolutionCondition } from '../../collection.interface';
import { PokemonVariant } from '../../../pokemon-pokeballs/pokemonPokeballs.interface';
import { PokemonDetailsInfo } from '../PokemonDetailsInfo/PokemonDetailsInfo';

export interface PokemonFromCollectionDetailsProps {
    pokemon: Pokemon;
    variant: PokemonVariant;
    evolutionCondition?: EvolutionCondition;
}

export const PokemonFromCollectionDetails = ({ pokemon, variant, evolutionCondition }: PokemonFromCollectionDetailsProps) => {
    return <PokemonDetailsInfo pokemon={pokemon} variant={variant} evolutionCondition={evolutionCondition} />;
};
