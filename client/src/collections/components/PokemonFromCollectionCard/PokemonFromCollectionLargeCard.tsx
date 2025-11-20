import { FlexContainer, GridContainer, Text, ThemeColorIndex } from "@consus/react-ui";
import styled from "styled-components";
import { displayPokemon, statusColorMap } from "../../../home/pokemon.utils";
import { usePokeballsMap } from "../../../pokeballs/pokeball.hooks";
import { PokemonPokeballsList } from "../../../pokemon-pokeballs/components/PokemonPokeballsList";
import { usePokemonBalls } from "../../../pokemon-pokeballs/pokemonPokeballs.hooks";
import { PokemonVariant } from "../../../pokemon-pokeballs/pokemonPokeballs.interface";
import { PokemonCardContainer } from "../../../pokes/components/PokemonCard/PokemonCardContainer";
import { PokemonImage } from "../../../pokes/components/PokemonImage/PokemonImage";
import { getPokemonImage } from "../../../pokes/pokemon.utils";
import { GamesList } from "../GamesList/GamesList";
import { PokemonFromCollectionCardProps } from "./PokemonFromCollectionCard";
import { usePokemonFromCollectionCard } from "./pokemonFromCollectionCard.hook";


const StyledPokemonCardContainer = styled(PokemonCardContainer)`
    display: flex;
    flex-direction: column;
    gap: ${({ theme }: any) => theme.spacing.md}px;
`

const InformationSquare = styled(FlexContainer)`
    border: 1px solid ${({ theme }: any) => theme.colors.gray.darkest};
    border-radius: ${({ theme }: any) => theme.spacing.xxs}px;
    padding: ${({ theme }: any) => theme.spacing.xxs}px;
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
    const [pokemonPokeballs, loadingPokemonPokeballs] = usePokemonBalls();
    const [pokeballsMap] = usePokeballsMap();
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
            <Text size='md' textAlign='center' weight='semiBold'>{displayPokemon(pokemon)}</Text>
            <PokemonImage src={getPokemonImage(pokemon, imageVariant)}
                alt={pokemon.name}
            />
            <FlexContainer direction='column' gap='xs'>
                <Text size='xs' textAlign='center'>Best pokeballs</Text>
                <PokemonPokeballsList pokemon={pokemon} variant={imageVariant as PokemonVariant} />
                <Text size='xs' textAlign='center'>Games</Text>
                <GamesList pokemon={pokemon} />
                <Text size='xs' textAlign='center'>Information</Text>
                <GridContainer columns={4}>
                    <InformationSquare direction='column' gap='xs'>
                        <Text size='xxs' textAlign='center'>ID</Text>
                        <Text size='xs' textAlign='center'>{pokemon.id}</Text>
                    </InformationSquare>
                    <InformationSquare direction='column' gap='xs'>
                        <Text size='xxs' textAlign='center'>Specie ID</Text>
                        <Text size='xs' textAlign='center'>{pokemon.specieId}</Text>
                    </InformationSquare>
                    <InformationSquare direction='column' gap='xs'>
                        <Text size='xxs' textAlign='center'>Ev. Chain ID</Text>
                        <Text size='xs' textAlign='center'>{pokemon.evolutionChainId}</Text>
                    </InformationSquare>
                    <InformationSquare direction='column' gap='xs'>
                        <Text size='xxs' textAlign='center'>Gen</Text>
                        <Text size='xs' textAlign='center'>{pokemon.generation}</Text>
                    </InformationSquare>
                </GridContainer>
            </FlexContainer>
        </StyledPokemonCardContainer>
    )
}