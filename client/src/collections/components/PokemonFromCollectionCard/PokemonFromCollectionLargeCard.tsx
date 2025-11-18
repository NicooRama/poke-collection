import { statusColorMap } from "../../../home/pokemon.utils";
import { gameToIcon, pokedexsToGames } from "../../../pokedexs/pokedex.utils";
import { PokemonCardContainer } from "../../../pokes/components/PokemonCard/PokemonCardContainer";
import { PokemonImage } from "../../../pokes/components/PokemonImage/PokemonImage";
import { getPokemonImage } from "../../../pokes/pokemon.utils";
import { PokemonFromCollectionCardProps } from "./PokemonFromCollectionCard";
import { usePokemonFromCollectionCard } from "./pokemonFromCollectionCard.hook";
import { ThemeColorIndex, Text } from "@consus/react-ui";
import styled from "styled-components";
import { FlexContainer } from "@consus/react-ui";

const GameImage = styled.img`
    width: 25px;
    height: 25px;
`

const StyledPokemonCardContainer = styled(PokemonCardContainer)`
    display: flex;
    flex-direction: column;
    gap: ${({ theme }: any) => theme.spacing.xxs}px;
`

const GamesContainer = styled(FlexContainer)`
    justify-content: center;
`

export const PokemonFromCollectionLargeCard = ({
    pokemon,
    pokemonCollected,
    onVariantChange,
    onFromGoChange,
    variantToShow,
    onRightClick,
    variants = [],
    female = false,
    imageVariant,
    ...props
}: PokemonFromCollectionCardProps) => {
    const { handleRightClick, handleVariantClick, handleFromGoClick, status } = usePokemonFromCollectionCard({
        pokemonCollected,
        onRightClick,
        onVariantChange,
        onFromGoChange,
        variantToShow,
    });

    return (
        <StyledPokemonCardContainer data-testid={'pokemon-card'}
            position={pokemon.position}
            color={statusColorMap.get(status()) as ThemeColorIndex}
            {...props}>
            <PokemonImage src={getPokemonImage(pokemon, imageVariant)}
                alt={pokemon.name}
            />
            <GamesContainer direction='row' gap='xxs'> 
                {/** number <= 493 and region === original => bdsp game **/}
                {/** change pokemon.pokedexNumber to pokemon, to find games **/}
                {
                    pokedexsToGames(pokemon.pokedexNumbers?.map((pokedexNumber) => pokedexNumber.pokedex) || []).map((game) => {
                        return <GameImage src={gameToIcon(game)} alt={game} />
                    }).reverse()
                }
            </GamesContainer>
        </StyledPokemonCardContainer>
    )
}