import {PokemonForm} from "./PokemonForm";
import Modal from 'react-modal';
import {mobileMediaQuery, ModalHeader, Text, ToggleButton} from "@consus/react-ui";
import styled from "styled-components";
import {PokemonDetails} from "./PokemonDetails";
import {faInfoCircle} from "@fortawesome/free-solid-svg-icons";
import {faWpforms} from "@fortawesome/free-brands-svg-icons";
import {Provider} from "../../providers/provider.interface";
import {displayPokemon} from "../pokemon.utils";
import {ModalContainer, modalStyles} from "./modal.layout";
import {PokemonFigure} from "../../groups/group.interface";
import {PokemonModal} from "../../pokes/components/PokemonModal/PokemonModal";



interface Props {
    pokemon?: PokemonFigure,
    isOpen: boolean,
    onClose: () => void,
    onFormSubmit: (values: any) => Promise<void>,
    isFormView: boolean,
    onChangeFormView: () => void;
    providers: Provider[];
}

export const PokemonFigureModal = ({
                                 pokemon,
                                 providers,
                                 isOpen,
                                 onClose,
                                 onFormSubmit,
                                 isFormView,
                                 onChangeFormView,
                             }: Props) => {
    return(<PokemonModal
        pokemon={pokemon}
        isOpen={isOpen}
        onClose={onClose}
        onFormSubmit={onFormSubmit}
        isFormView={isFormView}
        onChangeFormView={onChangeFormView}
        formComponent={<PokemonForm pokemon={pokemon as PokemonFigure} providers={providers} onSubmit={onFormSubmit}/>}
        detailsComponent={<PokemonDetails providers={providers} pokemon={pokemon as PokemonFigure}/>}
    />)
};
