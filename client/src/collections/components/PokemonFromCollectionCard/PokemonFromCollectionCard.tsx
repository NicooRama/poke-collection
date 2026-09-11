import React from 'react';
import {CollectionVariant, Pokemon, PokemonFromCollection, EvolutionCondition} from "../../collection.interface";
import {PokemonCard} from "../../../pokes/components/PokemonCard/PokemonCard";
import {Text} from "@consus/react-ui";
import {VariantIcon} from "../VariantIcon/VariantIcon";
import {Status} from "../../../groups/group.interface";
import PokemonGoHomeIcon from '../../../../public/assets/go/others/homeIcon.png';
import AlphaIcon from '../../../../public/assets/home/alpha.png';
import {usePokemonFromCollectionCard} from './pokemonFromCollectionCard.hook';
import {IsAlphaImage, IsFromGoImage} from './SpecialVariantImage';
import {PokemonPokeballsList} from "../../../pokemon-pokeballs/components/PokemonPokeballsList";
import styles from './PokemonFromCollectionCard.module.css';

export interface PokemonFromCollectionCardProps {
    pokemon: Pokemon;
    pokemonCollected: PokemonFromCollection;
    onVariantChange: (pokemonCollected: PokemonFromCollection, status: Status, variant: CollectionVariant) => void | Promise<void>;
    onFromGoChange?: (pokemonCollected: PokemonFromCollection) => void | Promise<void>;
    onAlphaChange?: (pokemonCollected: PokemonFromCollection) => void | Promise<void>;
    variantToShow?: CollectionVariant;
    imageVariant?: 'normal' | 'shiny'
    variants?: CollectionVariant[];
    female?: boolean;
    /** La mejor pokeball sobre la tarjeta. Se muestra salvo que la vista la apague. */
    showPokeballs?: boolean;
    "data-testid"?: string;

    [props: string]: any;

    evolutionCondition?: EvolutionCondition;
}

export const PokemonFromCollectionCard = ({
                                              pokemon,
                                              pokemonCollected,
                                              onVariantChange,
                                              onFromGoChange,
                                              onAlphaChange,
                                              variantToShow,
                                              onRightClick,
                                              variants = [],
                                              female = false,
                                              imageVariant,
                                              showPokeballs = true,
                                              /* La tarjeta compacta no lo dibuja —eso lo hace la grande— pero
                                                 hay que sacarlo igual del resto: con el spread terminaba como
                                                 atributo del div de `PokemonCard`, y React avisaba "does not
                                                 recognize the `evolutionCondition` prop on a DOM element". */
                                              evolutionCondition,
                                              ...props
                                          }: PokemonFromCollectionCardProps) => {

    const {handleRightClick, handleVariantClick, handleFromGoClick, handleAlphaClick, status} = usePokemonFromCollectionCard({
        pokemonCollected,
        onRightClick,
        onVariantChange,
        onFromGoChange,
        onAlphaChange,
        variantToShow,
    });
    return (<div className={styles.container} onContextMenu={handleRightClick}>
        {pokemonCollected?.quantity > 0 && <Text className={styles.quantityText} size={'xs'} weight={'semiBold'}>{pokemonCollected?.quantity}</Text>}
        <PokemonCard pokemon={{...pokemon, status: status()}}
                     female={female}
                     imageVariant={imageVariant}
                     {...props} />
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
        {showPokeballs && (
            <PokemonPokeballsList className={styles.styledPokemonPokeballsList} pokemon={pokemon} variant={imageVariant || 'normal'}
                                        formName={pokemon.form || pokemon.forms?.[0]?.name} withBorder={false}
                                        onlyBest={true}/>
        )}
        {
            !variantToShow && <div className={styles.variantsContainer}>
                {
                    variants.map((variant) => {
                        return <VariantIcon variant={variant}
                                            key={variant.type}
                                            status={pokemonCollected.variants ? pokemonCollected.variants[variant.type] : 'pending'}
                                            onClick={handleVariantClick}
                        />
                    })
                }
            </div>
        }
    </div>)
};
