import React from 'react';
import {Pokemon, PokemonFromCollection, EvolutionCondition, CollectionVariant} from "../../collection.interface";
import {PokemonModal} from "../../../pokes/components/PokemonModal/PokemonModal";
import {PokemonFromCollectionForm} from "../PokemonFromCollectionForm/PokemonFromCollectionForm";
import {PokemonFromCollectionDetails} from "./PokemonFromCollectionDetails";

export interface PokemonFromCollectionModalProps {
    pokemon?: Pokemon;
    pokemonCollected: PokemonFromCollection,
    isOpen: boolean,
    onClose: () => void,
    onFormSubmit: (values: any) => Promise<void>,
    isFormView: boolean,
    onChangeFormView: () => void;
    "data-testid"?: string;
    variant: 'normal' | 'shiny';
    evolutionCondition?: EvolutionCondition;
    /** Las variantes de la colección, para cambiarles el estado desde el formulario. */
    collectionVariants?: CollectionVariant[];
}

export const PokemonFromCollectionModal = ({
                                               pokemon,
                                               pokemonCollected,
                                               isOpen,
                                               onClose,
                                               onFormSubmit,
                                               isFormView,
                                               onChangeFormView,
                                               variant,
                                               evolutionCondition,
                                               collectionVariants,
                                               ...props}:PokemonFromCollectionModalProps) => {
    return(<PokemonModal
        pokemon={pokemon as Pokemon}
        isOpen={isOpen}
        onClose={onClose}
        onFormSubmit={onFormSubmit}
        isFormView={isFormView}
        onChangeFormView={onChangeFormView}
        formComponent={<PokemonFromCollectionForm pokemon={pokemonCollected} variants={collectionVariants} onSubmit={onFormSubmit} />}
        detailsComponent={pokemon ? <PokemonFromCollectionDetails pokemon={pokemon} variant={variant} evolutionCondition={evolutionCondition} /> : <div />}
        imageVariant={variant}
        {...props}
    />)
};
;
