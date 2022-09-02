import {ModalHeader} from "../../shared/components/modal-header/ModalHeader";
import {Pokemon} from "../pokemon.interface";
import {PokemonForm} from "./PokemonForm";
import Modal from 'react-modal';
import {
    fontAwesomeToIcon,
    mobileMediaQuery,
    Text,
    ToggleButton
} from "@consus/react-ui-v2";

import {StrUtils} from "@consus/js-utils";
import styled from "@emotion/styled";
import {PokemonDetails} from "./PokemonDetails";
import { faInfoCircle } from "@fortawesome/free-solid-svg-icons";
import {faWpforms} from "@fortawesome/free-brands-svg-icons";
import { Provider } from "../../providers/provider.interface";
import {displayPokemon} from "../pokemon.utils";


/** @jsxImportSource @emotion/react */

const ModalContainer = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  grid-gap: ${({theme}: any) => theme.spacing.sm}px;
`

const PokemonImageContainer = styled.div`
  text-align: center;
`

const PokemonImage = styled.img`
  width: 150px;
  height: auto;
`

const PokemonModalContentContainer = styled.div`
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

interface Props {
    pokemon?: Pokemon,
    isOpen: boolean,
    onClose: () => void,
    onFormSubmit: (values: any) => Promise<void>,
    isFormView: boolean,
    onChangeFormView: () => void;
    providers: Provider[];
}

export const PokemonModal = ({
                                 pokemon,
                                 providers,
                                 isOpen,
                                 onClose,
                                 onFormSubmit,
                                 isFormView,
                                 onChangeFormView,
                             }: Props) => {
    return (<Modal
        isOpen={isOpen}
        onRequestClose={onClose}
    >
        {
            pokemon && (
                <ModalContainer>
                    <ModalHeader onClose={onClose}>
                        <Text size={'md'} weight={'semiBold'}>{displayPokemon(pokemon)}</Text>
                    </ModalHeader>
                    <PokemonModalContentContainer>
                        <PokemonImageContainer>
                            <PokemonImage src={pokemon.image} alt={pokemon.image}/>
                            <StyledToggleButton enabled={isFormView} enabledIcon={faInfoCircle} disabledIcon={faWpforms}
                                          variant={'secondary'}
                                          onClick={onChangeFormView}>{isFormView ? 'Ver detalle' : 'Editar'}</StyledToggleButton>
                        </PokemonImageContainer>
                        {
                            isFormView ? <PokemonForm pokemon={pokemon} providers={providers} onSubmit={onFormSubmit}/> : <PokemonDetails providers={providers}  pokemon={pokemon}/>
                        }
                    </PokemonModalContentContainer>
                </ModalContainer>
            )
        }
    </Modal>)
};
