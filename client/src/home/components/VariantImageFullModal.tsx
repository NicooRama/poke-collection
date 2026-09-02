import Modal from 'react-modal';
import {ModalHeader, Text} from "@consus/react-ui";
import {modalStyles} from "./modal.layout";
import styles from "./VariantImageFullModal.module.css";

interface Props {
    image?: string;
    title?: string;
    isOpen: boolean;
    onClose: () => void;
}

export const VariantImageFullModal = ({image, title, isOpen, onClose}: Props) => {
    return (<Modal
        isOpen={isOpen}
        onRequestClose={onClose}
        style={modalStyles}
    >
        {
            image && (
                <div className={styles.wrapper}>
                    <ModalHeader onClose={onClose}>
                        <Text size={'md'} weight={'semiBold'}>{title}</Text>
                    </ModalHeader>
                    <img className={styles.fullImage} src={image} alt={title}/>
                </div>
            )
        }
    </Modal>)
};
