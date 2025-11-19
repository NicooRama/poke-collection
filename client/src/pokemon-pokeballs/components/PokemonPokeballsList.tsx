import { Pokemon, PokemonVariant } from "../../collections/collection.interface";
import { usePokeballsMap } from "../../pokeballs/pokeball.hooks";
import { usePokemonBalls } from "../pokemonPokeballs.hooks";
import { findPokemonPokeballs } from "../pokemonPokeballs.utils";
import { PokeballImage } from "../../pokeballs/components/PokeballImage";
import { FlexContainer } from "@consus/react-ui";
import styled from "styled-components";

const Container = styled(FlexContainer)`
    justify-content: center;
`;

export interface PokemonPokeballsListProps {
    pokemon: Pokemon;
    variant: PokemonVariant;
    className?: string;
}

export const PokemonPokeballsList = ({pokemon, variant, className}: PokemonPokeballsListProps) => {
    const [pokemonPokeballs] = usePokemonBalls();
    const [pokeballsMap] = usePokeballsMap();
    return (
        <Container direction="row" gap="xs" className={className}>
            {findPokemonPokeballs(pokemonPokeballs, pokemon.id, variant)?.pokeballKeys.map((pokemonPokeball) => (
                <PokeballImage pokeball={pokeballsMap.get(pokemonPokeball)!} />
            ))}
        </Container>
    )
}