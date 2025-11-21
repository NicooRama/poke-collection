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
import { LevelUpTrigger } from "../../../pokedexs/components/LevelUpTrigger/LevelUpTrigger";
import { TradeTrigger } from "../../../pokedexs/components/TradeTrigger/TradeTrigger";
import { UseItemTrigger } from "../../../pokedexs/components/UseItemTrigger/UseItemTrigger";
import { ItemHeld } from "../../../pokedexs/components/ItemHeld/ItemHeld";
import { KnowMove } from "../../../pokedexs/components/KnowMove/KnowMove";
import { Happiness } from "../../../pokedexs/components/Happiness/Happiness";
import { TimeOfDayCondition } from "../../../pokedexs/components/TimeOfDayCondition/TimeOfDayCondition";
import { TurnUpsideDownCondition } from "../../../pokedexs/components/TurnUpsideDownCondition/TurnUpsideDownCondition";
import { LocationCondition } from "../../../pokedexs/components/LocationCondition/LocationCondition";
import { SpinTrigger } from "../../../pokedexs/components/SpinTrigger/SpinTrigger";
import { EvolutionDetails } from "../../../pokedexs/components/EvolutionDetails/EvolutionDetails";
import { Pokemon } from "../../collection.interface";

const StyledPokemonCardContainer = styled(PokemonCardContainer)`
    display: flex;
    flex-direction: column;
    gap: ${({ theme }: any) => theme.spacing.md}px;
`

const InformationSquare = styled(FlexContainer)`
    border: 1px solid ${({ theme }: any) => theme.colors.gray.darkest};
    border-radius: ${({ theme }: any) => theme.borderRadius}px;
    padding: ${({ theme }: any) => theme.spacing.xxs}px;
    justify-content: center;

`

const EvolutionInformationSquare = styled(InformationSquare)`
    width: fit-content;
    align-self: center;
    padding: ${({ theme }: any) => theme.spacing.xxs}px ${({ theme }: any) => theme.spacing.xs}px;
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
    evolutionCondition,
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

                <Text size='xs' textAlign='center'>{evolutionCondition?.ancestorPokemonName ? `Evoluciona de ${displayPokemon({name: evolutionCondition?.ancestorPokemonName} as Pokemon)} al` : 'Evolución'}</Text>
                <EvolutionInformationSquare>
                    <EvolutionDetails evolutionCondition={evolutionCondition!} />
                </EvolutionInformationSquare>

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
                        <Text size='xxs' textAlign='center'>Ev. ID</Text>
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