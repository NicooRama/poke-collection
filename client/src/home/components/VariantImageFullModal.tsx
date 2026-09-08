import {Modal} from '@consus/react-ui';
import styles from './VariantImageFullModal.module.css';

interface Props {
    image?: string;
    title?: string;
    isOpen: boolean;
    onClose: () => void;
}

/** Una foto de variante a tamaño completo. */
export const VariantImageFullModal = ({image, title, isOpen, onClose}: Props) => (
    <Modal open={isOpen && !!image} onClose={onClose} title={title ?? ''} size={'lg'}>
        {!!image && <img className={styles.fullImage} src={image} alt={title}/>}
    </Modal>
);
