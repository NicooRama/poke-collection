import { Status } from "../../../groups/group.interface";
import { CollectionVariant, PokemonFromCollection } from "../../collection.interface";

export const usePokemonFromCollectionCard = ({
    pokemonCollected,
    onRightClick,
    onVariantChange,
    onFromGoChange,
    variantToShow,
}: {
    pokemonCollected: PokemonFromCollection;
    onRightClick: (pokemonCollected: PokemonFromCollection) => void | Promise<void>;
    onVariantChange: (pokemonCollected: PokemonFromCollection, status: Status, variant: CollectionVariant) => void | Promise<void>;
    onFromGoChange?: (pokemonCollected: PokemonFromCollection) => void | Promise<void>;
    variantToShow?: CollectionVariant;
}) => {

    const handleRightClick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        onRightClick(pokemonCollected);
    }

    const handleVariantClick = (status: Status, variant: CollectionVariant) => {
        onVariantChange(pokemonCollected, status, variant);
    }

    const handleFromGoClick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (onFromGoChange) {
            onFromGoChange(pokemonCollected);
        }
    }

    const status = () => {
        if (!variantToShow) {
            return pokemonCollected?.status || 'pending';
        }
        if (pokemonCollected?.variants) {
            return pokemonCollected.variants[variantToShow.type] || 'pending';
        }
        return 'pending';
    }

    return {
        handleRightClick,
        handleVariantClick,
        handleFromGoClick,
        status
    }
}