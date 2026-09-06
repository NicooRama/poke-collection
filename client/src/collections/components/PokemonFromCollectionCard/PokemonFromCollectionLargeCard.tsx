import {Text} from "@consus/react-ui";
import {FlexContainer} from "../../../lib/@consus/react-ui/legacy";
import {displayPokemon} from "../../../home/pokemon.utils";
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
import styles from './PokemonFromCollectionLargeCard.module.css';
import {cx} from '../../../shared/styles/cx';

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
        <PokemonCardContainer data-testid={'pokemon-card'}
                                    position={pokemon.position}
                                    status={status()}
                                    onContextMenu={handleRightClick}
                                    {...props} className={cx(styles.styledPokemonCardContainer, (props as {className?: string}).className)}
        >
            <FlexContainer className={styles.nameContainer} direction={'column'} gap={'none'}>
                <Text size='md' textAlign='center' weight='semiBold'>{displayPokemon(pokemon)}</Text>
                 <Text size='sm' textAlign='center'>{description}</Text>
            </FlexContainer>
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
            {female && <img className={styles.femaleImg} src={FemaleIcon} alt="Female"/>}
            <PokemonDetailsInfo pokemon={pokemon} variant={imageVariant as PokemonVariant} evolutionCondition={evolutionCondition} />
        </PokemonCardContainer>
    )
}
