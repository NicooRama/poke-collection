/** @jsxImportSource @emotion/react */
import styled from '@emotion/styled';
import Modal from 'react-modal';
import {Group, Pokemon, Provider} from "../pokemon.interface";
import {mobileMediaQuery, Text, ToggleButton} from '@consus/react-ui-v2';
import {ModalHeader} from "../../shared/components/modal-header/ModalHeader";
import {StrUtils} from '@consus/js-utils';
import {PokemonForm} from "./PokemonForm";
import {PokemonDetails} from "./PokemonDetails";
import {faInfoCircle} from "@fortawesome/free-solid-svg-icons";
import {faWpforms} from "@fortawesome/free-brands-svg-icons";
import {GroupForm} from "./GroupForm";
import {GroupDetails} from "./GroupDetails";
import {displayPokemon} from "../pokemon.utils";

const ModalContainer = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  grid-gap: ${({theme}: any) => theme.spacing.sm}px;
`

const PokemonImageContainer = styled.div`
  display: flex;
  gap: 12px;
  text-align: center;
  flex-direction: column;
`

const PokemonImages = styled.div`
  display: flex;
  gap: 12px;
  flex-direction: column;

  ${mobileMediaQuery} {
    display: grid;
    grid-template-columns: 1fr 1fr 1fr;
  }
`

const PokemonImage = styled.img`
  width: 150px;
  height: auto;

  ${mobileMediaQuery} {
    width: 100%;
  }
`

const GroupModalContentContainer = styled.div`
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
    group?: Group;
    isOpen: boolean;
    onClose: () => void;
    onFormSubmit: (values: any) => Promise<void>,
    isFormView: boolean,
    onChangeFormView: () => void;
    providers: Provider[];
}

export const GroupModal = ({
                               group,
                               providers,
                               isOpen,
                               onClose,
                               onFormSubmit,
                               isFormView,
                               onChangeFormView,
                           }: Props) => {
    return (
        <Modal
            isOpen={isOpen}
            onRequestClose={onClose}
        >
            {
                group && <ModalContainer>
                    <ModalHeader onClose={onClose}>
                        <Text size={'md'}
                              weight={'semiBold'}>Evoluciones {displayPokemon(group.pokemons[0] as Pokemon)}</Text>
                    </ModalHeader>
                    <GroupModalContentContainer>
                        <PokemonImageContainer>
                            <PokemonImages>
                                {
                                    group.pokemons.map((pokemon) => (
                                        <PokemonImage src={pokemon.image} alt={pokemon.image}/>
                                    ))
                                }
                            </PokemonImages>
                            <StyledToggleButton enabled={isFormView} enabledIcon={faInfoCircle} disabledIcon={faWpforms}
                                                variant={'secondary'}
                                                onClick={onChangeFormView}>{isFormView ? 'Ver detalle' : 'Editar'}</StyledToggleButton>
                        </PokemonImageContainer>
                        {
                            isFormView ? <GroupForm group={group} providers={providers} onSubmit={onFormSubmit}/> :
                                <GroupDetails group={group} providers={providers}/>
                        }
                    </GroupModalContentContainer>
                </ModalContainer>
            }
        </Modal>
    )
};
