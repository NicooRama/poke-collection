import { Pokemon, PokemonVariant } from "../../collections/collection.interface";
import { usePokeballsMap } from "../../pokeballs/pokeball.hooks";
import { usePokemonBalls } from "../pokemonPokeballs.hooks";
import { findPokemonPokeballs } from "../pokemonPokeballs.utils";
import { PokeballImage } from "../../pokeballs/components/PokeballImage";
import { FlexContainer } from "@consus/react-ui";
import styled, { css } from "styled-components";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faQuestion } from "@fortawesome/free-solid-svg-icons";

const Container = styled(FlexContainer) <{ withBorder?: boolean }>`
    justify-content: center;
    align-items: center;
    width: fit-content;
    margin: 0 auto;
    

    ${({ withBorder }: any) => withBorder && css`
        border: 1px solid ${({ theme }: any) => theme.colors.gray.darkest};
        border-radius: ${({ theme }: any) => theme.borderRadius}px;
        padding: ${({ theme }: any) => theme.spacing.xs}px;
        min-height: 30px;
    min-width: 30px;
    `}
`;

export interface PokemonPokeballsListProps {
    pokemon: Pokemon;
    variant: PokemonVariant;
    formName?: string | null;
    withBorder?: boolean;
    className?: string;
}

export const PokemonPokeballsList = ({ pokemon, variant, formName, withBorder = true, className }: PokemonPokeballsListProps) => {
    const [pokemonPokeballs] = usePokemonBalls();
    const [pokeballsMap] = usePokeballsMap();

    const foundPokeballs = findPokemonPokeballs(pokemonPokeballs, pokemon.id, variant, formName);

    if (!foundPokeballs) return <Container direction="row" gap="xs" withBorder={withBorder}>
        <FontAwesomeIcon icon={faQuestion} />
    </Container>;

    return (
        <Container direction="row" gap="xs" className={className} withBorder={withBorder}>
            {foundPokeballs?.pokeballKeys.map((pokemonPokeball) => (
                <PokeballImage pokeball={pokeballsMap.get(pokemonPokeball)!} />
            ))}
        </Container>
    )
}