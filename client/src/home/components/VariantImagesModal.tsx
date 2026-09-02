import Modal from 'react-modal';
import {ModalHeader, Text} from "@consus/react-ui";
import {ModalContainer, modalStyles} from "./modal.layout";
import {Variant} from "../../groups/group.interface";
import styles from "./VariantImagesModal.module.css";

interface Props {
    variant?: Variant;
    isOpen: boolean;
    onClose: () => void;
}

export const VariantImagesModal = ({variant, isOpen, onClose}: Props) => {
    return (<Modal
        isOpen={isOpen}
        onRequestClose={onClose}
        style={modalStyles}
    >
        {
            variant && (
                <ModalContainer className={styles.container}>
                    <ModalHeader onClose={onClose}>
                        <Text size={'md'} weight={'semiBold'}>
                            {variant.name}{variant.code ? ` (${variant.code})` : ''}
                        </Text>
                    </ModalHeader>
                    <div className={styles.imagesGrid}>
                        {
                            variant.images
                                .filter((image) => !!image)
                                .map((image, index) => (
                                    <img className={styles.variantImage} key={index} src={image} alt={`${variant.name} ${index + 1}`}/>
                                ))
                        }
                    </div>
                </ModalContainer>
            )
        }
    </Modal>)
};
