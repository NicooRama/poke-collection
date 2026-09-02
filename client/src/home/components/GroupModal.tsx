import Modal from 'react-modal';
import {ModalHeader, Text, ToggleButton} from '@consus/react-ui';
import {faInfoCircle} from "@fortawesome/free-solid-svg-icons";
import {faWpforms} from "@fortawesome/free-brands-svg-icons";
import {GroupForm} from "./GroupForm";
import {GroupDetails} from "./GroupDetails";
import {displayPokemon} from "../pokemon.utils";
import {ModalContainer, modalStyles} from "./modal.layout";
import {Group, PokemonFigure} from "../../groups/group.interface";
import {Provider} from "../../providers/provider.interface";
import styles from "./GroupModal.module.css";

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
            style={modalStyles}
        >
            {
                group && <ModalContainer>
                    <ModalHeader onClose={onClose}>
                        <Text size={'md'}
                              weight={'semiBold'}>Evoluciones {displayPokemon(group.pokemons[0] as PokemonFigure)}</Text>
                    </ModalHeader>
                    <div className={styles.content}>
                        <div className={styles.imageContainer}>
                            <div className={styles.images}>
                                {
                                    group.pokemons.map((pokemon) => (
                                        <img key={pokemon.name} className={styles.image} src={pokemon.image} alt={pokemon.image}/>
                                    ))
                                }
                            </div>
                            <ToggleButton enabled={isFormView} enabledIcon={faInfoCircle} disabledIcon={faWpforms}
                                          className={styles.toggle}
                                          variant={'outline'}
                                          onClick={onChangeFormView}>{isFormView ? 'Ver detalle' : 'Editar'}</ToggleButton>
                        </div>
                        {
                            isFormView ? <GroupForm group={group} providers={providers} onSubmit={onFormSubmit}/> :
                                <GroupDetails group={group} providers={providers}/>
                        }
                    </div>
                </ModalContainer>
            }
        </Modal>
    )
};
