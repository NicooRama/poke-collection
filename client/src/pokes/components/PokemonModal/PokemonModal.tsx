import React from 'react';
import {ModalHeader, ToggleButton, Text} from '@consus/react-ui';
import {ModalContainer, modalStyles} from "../../../home/components/modal.layout";
import {displayPokemon} from "../../../home/pokemon.utils";
import {PokemonFigure} from "../../../groups/group.interface";
import {Pokemon} from "../../../collections/collection.interface";
import Modal from 'react-modal';
import {getPokemonImage} from "../../pokemon.utils";
import {faInfoCircle} from "@fortawesome/free-solid-svg-icons";
import {faWpforms} from "@fortawesome/free-brands-svg-icons";
import {ComponentPropsWithoutRef} from 'react';
import {cx} from '../../../shared/styles/cx';
import styles from './PokemonModal.module.css';

export const PokemonModalContentContainer = ({className, ...props}: ComponentPropsWithoutRef<'div'>) => (
    <div {...props} className={cx(styles.pokemonModalContentContainer, className)}/>
);export interface PokemonModalProps {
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
                        <div className={styles.pokemonImageContainer}>
                            <img className={styles.pokemonImage} src={getPokemonImage(pokemon, imageVariant)} alt={pokemon.name}/>
                            <ToggleButton className={styles.styledToggleButton} enabled={isFormView} enabledIcon={faInfoCircle} disabledIcon={faWpforms}
                                //@ts-ignore
                                                variant={'outline'}
                                                onClick={onChangeFormView}>{isFormView ? 'Ver detalle' : 'Editar'}</ToggleButton>
                        </div>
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
