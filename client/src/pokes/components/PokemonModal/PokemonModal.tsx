import React from 'react';
import styled from 'styled-components';
import {mobileMediaQuery, ModalHeader, ToggleButton, Text} from "@consus/react-ui";
import {ModalContainer, modalStyles} from "../../../home/components/modal.layout";
import {displayPokemon} from "../../../home/pokemon.utils";
import {PokemonForm} from "../../../home/components/PokemonForm";
import {PokemonDetails} from "../../../home/components/PokemonDetails";
import {PokemonFigure} from "../../../groups/group.interface";
import {Pokemon} from "../../../collections/collection.interface";
import Modal from 'react-modal';
import {getPokemonImage} from "../../pokemon.utils";
import {faInfoCircle} from "@fortawesome/free-solid-svg-icons";
import {faWpforms} from "@fortawesome/free-brands-svg-icons";

const PokemonImageContainer = styled.div`
  text-align: center;
`

const PokemonImage = styled.img`
  width: 150px;
  height: auto;
`

export const PokemonModalContentContainer = styled.div`
  display: grid;
  grid-template-columns: auto 1fr;
  grid-gap: ${({theme}: any) => theme.spacing.md}px;

  ${mobileMediaQuery} {
    grid-template-columns: 1fr;
  }
`

const StyledToggleButton = styled(ToggleButton)`
  &.with-children {
    width: fill-available;
    text-align: center;
    justify-content: center;
  }
`

export interface PokemonModalProps {
    pokemon?: PokemonFigure | Pokemon,
    isOpen: boolean,
    onClose: () => void,
    onFormSubmit: (values: any) => Promise<void>,
    isFormView: boolean,
    onChangeFormView: () => void;
    imageVariant?: string;
    "data-testid"?: string;
    formComponent?: any;
    detailsComponent: any;
}

export const PokemonModal = ({
                                 pokemon,
                                 isOpen,
                                 onClose,
                                 onFormSubmit,
                                 isFormView,
                                 onChangeFormView,
                                 imageVariant = 'normal',
                                 formComponent: FormComponent,
                                 detailsComponent: DetailsComponent,
                                 ...props
                             }: PokemonModalProps) => {
    return (<Modal
        isOpen={isOpen}
        onRequestClose={onClose}
        style={modalStyles}
        {...props}
    >
        {
            pokemon && (
                <ModalContainer>
                    <ModalHeader onClose={onClose}>
                        <Text size={'md'} weight={'semiBold'}>{displayPokemon(pokemon)}</Text>
                    </ModalHeader>
                    <PokemonModalContentContainer>
                        <PokemonImageContainer>
                            <PokemonImage src={getPokemonImage(pokemon, imageVariant)} alt={pokemon.name}/>
                            <StyledToggleButton enabled={isFormView} enabledIcon={faInfoCircle} disabledIcon={faWpforms}
                                //@ts-ignore
                                                variant={'secondary'}
                                                onClick={onChangeFormView}>{isFormView ? 'Ver detalle' : 'Editar'}</StyledToggleButton>
                        </PokemonImageContainer>
                        {
                            isFormView ? FormComponent : DetailsComponent
                        }
                    </PokemonModalContentContainer>
                </ModalContainer>
            )
        }
    </Modal>)
};
;
