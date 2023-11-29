import React from 'react';
import styled from 'styled-components';
import {Provider} from "../../../providers/provider.interface";
import {Pokemon, PokemonFromCollection} from "../../collection.interface";
import {ModalContainer, modalStyles} from "../../../home/components/modal.layout";
import {displayPokemon} from "../../../home/pokemon.utils";
import {PokemonForm} from "../../../home/components/PokemonForm";
import {PokemonDetails} from "../../../home/components/PokemonDetails";
import {ModalHeader, Text} from "@consus/react-ui";
import Modal from 'react-modal';
import {PokemonImage} from "../../../pokes/components/PokemonImage/PokemonImage";
import {PokemonModal} from "../../../pokes/components/PokemonModal/PokemonModal";
import {PokemonFigure} from "../../../groups/group.interface";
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
