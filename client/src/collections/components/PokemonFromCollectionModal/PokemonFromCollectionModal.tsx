import React from 'react';
import styled from 'styled-components';
import {Pokemon, PokemonFromCollection} from "../../collection.interface";
import {PokemonModal} from "../../../pokes/components/PokemonModal/PokemonModal";
import {PokemonFromCollectionForm} from "../PokemonFromCollectionForm/PokemonFromCollectionForm";

const PokemonImageContainer = styled.div`
  text-align: center;
`

const Container = styled.div`
`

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
                                               ...props}:PokemonFromCollectionModalProps) => {
    return(<PokemonModal
        pokemon={pokemon as Pokemon}
        isOpen={isOpen}
        onClose={onClose}
        onFormSubmit={onFormSubmit}
        isFormView={isFormView}
        onChangeFormView={onChangeFormView}
        formComponent={<PokemonFromCollectionForm pokemon={pokemonCollected} onSubmit={onFormSubmit} />}
        detailsComponent={<div />}
        imageVariant={variant}
        {...props}
    />)
};
;
