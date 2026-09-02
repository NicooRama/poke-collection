import Modal from 'react-modal';
import {ModalHeader, Text, ToggleButton} from "@consus/react-ui";
import {faInfoCircle} from "@fortawesome/free-solid-svg-icons";
import {faWpforms} from "@fortawesome/free-brands-svg-icons";
import {modalStyles} from "./modal.layout";
import {PokemonForm} from "./PokemonForm";
import {PokemonDetails} from "./PokemonDetails";
import {FigureFlags, hasFlags} from "./FigureFlags";
import {displayPokemon} from "../pokemon.utils";
import {PokemonFigure, Status, Variant} from "../../groups/group.interface";
import {Provider} from "../../providers/provider.interface";
import {StatusTagList} from "../../core/components/StatusFilter/StatusTagList";
import styles from "./PokemonFigureModal.module.css";

interface Props {
    pokemon?: PokemonFigure;
    isOpen: boolean;
    onClose: () => void;
    onFormSubmit: (values: any) => Promise<void>;
    onStatusChange: (pokemon: PokemonFigure, status: Status) => void;
    onVariantStatusChange: (pokemon: PokemonFigure, variant: Variant, status: Status) => void;
    isFormView: boolean;
    onChangeFormView: () => void;
    providers: Provider[];
}

export const PokemonFigureModal = ({
                                       pokemon,
                                       providers,
                                       isOpen,
                                       onClose,
                                       onFormSubmit,
                                       onStatusChange,
                                       onVariantStatusChange,
                                       isFormView,
                                       onChangeFormView,
                                   }: Props) => {
    return (<Modal
        isOpen={isOpen}
        onRequestClose={onClose}
        style={modalStyles}
    >
        {
            pokemon && (
                <div className={styles.wrapper}>
                    <ModalHeader onClose={onClose}>
                        <Text size={'md'} weight={'semiBold'}>{displayPokemon(pokemon)}</Text>
                    </ModalHeader>
                    <div className={styles.body}>
                        <div className={styles.left}>
                            <img className={styles.image} src={pokemon.image} alt={pokemon.name}/>
                            {
                                hasFlags(pokemon) &&
                                <div className={styles.flagsRow}>
                                    <FigureFlags pokemon={pokemon} size={16}/>
                                </div>
                            }
                            <div className={styles.statusControl}>
                                <StatusTagList selected={pokemon.status}
                                               size={'xs'}
                                               onChange={(status: any) => onStatusChange(pokemon, status.value)}/>
                            </div>
                            <ToggleButton enabled={isFormView}
                                          enabledIcon={faInfoCircle}
                                          disabledIcon={faWpforms}
                                          className={styles.toggle}
                                          variant={'outline'}
                                          onClick={onChangeFormView}>
                                {isFormView ? 'Ver detalle' : 'Editar'}
                            </ToggleButton>
                        </div>
                        <div className={styles.right}>
                            {
                                isFormView
                                    ? <PokemonForm pokemon={pokemon} providers={providers} onSubmit={onFormSubmit}/>
                                    : <PokemonDetails pokemon={pokemon}
                                                      providers={providers}
                                                      onVariantStatusChange={(variant, status) => onVariantStatusChange(pokemon, variant, status)}/>
                            }
                        </div>
                    </div>
                </div>
            )
        }
    </Modal>)
};
