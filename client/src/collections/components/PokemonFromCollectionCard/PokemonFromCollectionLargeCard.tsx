import {FlexContainer, Text, ThemeColorIndex} from "@consus/react-ui";
import styled from "styled-components";
import {displayPokemon, statusColorMap} from "../../../home/pokemon.utils";
import {PokemonVariant} from "../../../pokemon-pokeballs/pokemonPokeballs.interface";
import {PokemonCardContainer} from "../../../pokes/components/PokemonCard/PokemonCardContainer";
import {PokemonImage} from "../../../pokes/components/PokemonImage/PokemonImage";
import {getPokemonImage} from "../../../pokes/pokemon.utils";
import {PokemonFromCollectionCardProps} from "./PokemonFromCollectionCard";
import {usePokemonFromCollectionCard} from "./pokemonFromCollectionCard.hook";
import {IsAlphaImage, IsFromGoImage} from "./SpecialVariantImage";
import {PokemonDetailsInfo} from "../PokemonDetailsInfo/PokemonDetailsInfo";
import PokemonGoHomeIcon from "../../../../public/assets/go/others/homeIcon.png";
import AlphaIcon from '../../../../public/assets/home/alpha.png';
import FemaleIcon from '../../../../public/assets/go/variants/female.png';

const StyledPokemonCardContainer = styled(PokemonCardContainer)`
    display: flex;
    flex-direction: column;
    gap: ${({theme}: any) => theme.spacing.md}px;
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

export const PokemonFromCollectionLargeCard = ({
                                                   pokemon,
                                                   pokemonCollected,
                                                   onVariantChange,
                                                   onFromGoChange,
                                                   onAlphaChange,
                                                   variantToShow,
                                                   onRightClick,
                                                   variants = [],
                                                   female = false,
                                                   description,
                                                   imageVariant,
                                                   evolutionCondition,
                                                   ...props
                                               }: PokemonFromCollectionCardProps) => {
    const {handleRightClick, handleFromGoClick, handleAlphaClick, status} = usePokemonFromCollectionCard({
        pokemonCollected,
        onRightClick,
        onVariantChange,
        onFromGoChange,
        onAlphaChange,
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
            <IsFromGoImage
                src={PokemonGoHomeIcon}
                alt="Pokemon Go"
                on={pokemonCollected.isFromGo}
                onClick={handleFromGoClick}
            />
            <IsAlphaImage
                src={AlphaIcon}
                alt="Alfa"
                on={pokemonCollected.alpha}
                onClick={handleAlphaClick}
            />
            {female && <FemaleImg src={FemaleIcon} alt="Female"/>}
            <PokemonDetailsInfo pokemon={pokemon} variant={imageVariant as PokemonVariant} evolutionCondition={evolutionCondition} />
        </StyledPokemonCardContainer>
    )
}
