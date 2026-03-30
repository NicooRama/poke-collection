import {FlexContainer, GridContainer, Text, ThemeColorIndex} from "@consus/react-ui";
import styled from "styled-components";
import {displayPokemon, statusColorMap} from "../../../home/pokemon.utils";
import {PokemonPokeballsList} from "../../../pokemon-pokeballs/components/PokemonPokeballsList";
import {PokemonVariant} from "../../../pokemon-pokeballs/pokemonPokeballs.interface";
import {PokemonCardContainer} from "../../../pokes/components/PokemonCard/PokemonCardContainer";
import {PokemonImage} from "../../../pokes/components/PokemonImage/PokemonImage";
import {getPokemonImage} from "../../../pokes/pokemon.utils";
import {GamesList} from "../GamesList/GamesList";
import {PokemonFromCollectionCardProps} from "./PokemonFromCollectionCard";
import {usePokemonFromCollectionCard} from "./pokemonFromCollectionCard.hook";
import {EvolutionDetails} from "../../../pokedexs/components/EvolutionDetails/EvolutionDetails";
import {Pokemon} from "../../collection.interface";
import {IsFromGoImg} from "./IsFromGoImg";
import PokemonGoHomeIcon from "../../../../public/assets/go/others/homeIcon.png";
import FemaleIcon from '../../../../public/assets/go/variants/female.png';

const StyledPokemonCardContainer = styled(PokemonCardContainer)`
    display: flex;
    flex-direction: column;
    gap: ${({theme}: any) => theme.spacing.md}px;
`

const InformationSquare = styled(FlexContainer)`
    border: 1px solid ${({theme}: any) => theme.colors.gray.darkest};
    border-radius: ${({theme}: any) => theme.borderRadius}px;
    padding: ${({theme}: any) => theme.spacing.xxs}px;
    justify-content: center;
`

const FemaleImg = styled.img`
    width: 25px;
    height: 25px;
    position: absolute;
    top: 10px;
    right: 15px;
`;

const NameContainer = styled(FlexContainer)`
    flex: 1;
    justify-content: center;
`;

const EvolutionInformationSquare = styled(InformationSquare)`
    width: fit-content;
    align-self: center;
    padding: ${({theme}: any) => theme.spacing.xxs}px ${({theme}: any) => theme.spacing.xs}px;
    min-height: 19px;
    align-items: center;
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
                                                   description,
                                                   imageVariant,
                                                   evolutionCondition,
                                                   ...props
                                               }: PokemonFromCollectionCardProps) => {
    const {handleRightClick, handleFromGoClick, status} = usePokemonFromCollectionCard({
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
                                    onContextMenu={handleRightClick}
                                    {...props}
        >
            <NameContainer direction={'column'} gap={'none'}>
                <Text size='md' textAlign='center' weight='semiBold'>{displayPokemon(pokemon)}</Text>
                 <Text size='sm' textAlign='center'>{description}</Text>
            </NameContainer>
            <PokemonImage src={getPokemonImage(pokemon, imageVariant)}
                          alt={pokemon.name}
            />
            <IsFromGoImg
                src={PokemonGoHomeIcon}
                alt="Pokemon Go"
                on={pokemonCollected.isFromGo}
                onClick={handleFromGoClick}
            />
            {female && <FemaleImg src={FemaleIcon} alt="Female"/>}
            <FlexContainer direction='column' gap='xs'>
                <Text size='xs' textAlign='center'>Best pokeballs</Text>
                <PokemonPokeballsList pokemon={pokemon} variant={imageVariant as PokemonVariant} formName={pokemon.form || pokemon.forms?.[0]?.name}/>
                <Text size='xs' textAlign='center'>Games</Text>
                <GamesList pokemon={pokemon}/>

                <Text size='xs'
                      textAlign='center'>{evolutionCondition?.ancestorPokemonName ? `Evoluciona de ${displayPokemon({name: evolutionCondition?.ancestorPokemonName} as Pokemon)} al` : 'Evolución'}</Text>
                <EvolutionInformationSquare>
                    <EvolutionDetails evolutionCondition={evolutionCondition!}/>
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
