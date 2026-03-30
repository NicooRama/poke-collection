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
    onlyBest?: boolean;
}

export const PokemonPokeballsList = ({ pokemon, variant, formName, withBorder = true, className, onlyBest }: PokemonPokeballsListProps) => {
    const [pokemonPokeballs] = usePokemonBalls();
    const [pokeballsMap] = usePokeballsMap();

    const foundPokeballs = findPokemonPokeballs(pokemonPokeballs, pokemon.id, variant, formName);

    if (!foundPokeballs) {
        if(onlyBest) {
            return undefined;
        }

        return <Container direction="row" gap="xs" withBorder={withBorder} className={className}>
            <FontAwesomeIcon icon={faQuestion} />
        </Container>
    };

    const pokeballKeys = onlyBest ? foundPokeballs.pokeballKeys.slice(0, 1) : foundPokeballs.pokeballKeys;

    return (
        <Container direction="row" gap="xs" className={className} withBorder={withBorder}>
            {pokeballKeys.map((pokemonPokeball) => (
                <PokeballImage pokeball={pokeballsMap.get(pokemonPokeball)!} />
            ))}
        </Container>
    )
}
