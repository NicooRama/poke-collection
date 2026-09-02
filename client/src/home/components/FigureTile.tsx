import {useState} from "react";
import {Text} from "@consus/react-ui";
import {PokemonFigure, Status, Variant} from "../../groups/group.interface";
import {PokemonImage} from "../../pokes/components/PokemonImage/PokemonImage";
import {displayPokemon, statusToDisplay} from "../pokemon.utils";
import {FigureFlags, hasFlags} from "./FigureFlags";
import {VariantImagesModal} from "./VariantImagesModal";
import status from "../../shared/styles/status.module.css";
import styles from "./FigureTile.module.css";

const MAX_VARIANT_MINIATURES = 4;
const STATUS_CYCLE: Status[] = ['pending', 'shipped', 'owned', 'perfect'];

interface Props {
    pokemon: PokemonFigure;
    onOpen: () => void;
    onStatusChange: (status: Status) => void;
    onRightClick?: () => void;
}

export const FigureTile = ({pokemon, onOpen, onStatusChange, onRightClick}: Props) => {
    const [viewedVariant, setViewedVariant] = useState<Variant | undefined>(undefined);

    const variants = (pokemon.variants || []).filter((variant) => variant.images && variant.images.some((image) => !!image));
    const visibleVariants = variants.slice(0, MAX_VARIANT_MINIATURES);
    const overflowCount = variants.length - visibleVariants.length;

    const cycleStatus = (event: any) => {
        event.stopPropagation();
        const currentIndex = STATUS_CYCLE.indexOf(pokemon.status as Status);
        const nextStatus = STATUS_CYCLE[(currentIndex + 1) % STATUS_CYCLE.length];
        onStatusChange(nextStatus);
    }

    const handleVariantClick = (variant: Variant, event: any) => {
        event.stopPropagation();
        setViewedVariant(variant);
    }

    const handleContextMenu = (event: any) => {
        if (!onRightClick) return;
        event.preventDefault();
        onRightClick();
    }

    return (<div className={styles.tile}>
        <button type={'button'}
                className={`${status.status} ${styles.imageButton}`}
                data-status={pokemon.status}
                onClick={onOpen}
                onContextMenu={handleContextMenu}
                title={displayPokemon(pokemon)}>
            {
                hasFlags(pokemon) &&
                <span className={styles.flags}>
                    <FigureFlags pokemon={pokemon} size={11}/>
                </span>
            }
            <PokemonImage src={pokemon.image} alt={pokemon.name} size={56}/>
        </button>
        {
            visibleVariants.length > 0 &&
            <div className={styles.variants}>
                {
                    visibleVariants.map((variant) => (
                        <img key={variant.variantId}
                             className={`${status.status} ${styles.variantMini}`}
                             data-status={variant.status}
                             src={variant.images.find((image) => !!image)}
                             alt={variant.name}
                             onClick={(event) => handleVariantClick(variant, event)}/>
                    ))
                }
                {overflowCount > 0 && <div className={styles.variantOverflow}>+{overflowCount}</div>}
            </div>
        }
        <button type={'button'}
                className={`${status.status} ${styles.statusPill}`}
                data-status={pokemon.status}
                onClick={cycleStatus}
                title={'Cambiar estado'}>
            {statusToDisplay(pokemon.status)}
        </button>
        <Text className={styles.name} size={'xxs'} color={'fade'}>{displayPokemon(pokemon)}</Text>
        <VariantImagesModal variant={viewedVariant}
                            isOpen={!!viewedVariant}
                            onClose={() => setViewedVariant(undefined)}/>
    </div>)
};
