import {Modal} from '@consus/react-ui';
import {Variant} from '../../groups/group.interface';
import styles from './VariantImagesModal.module.css';

interface Props {
    variant?: Variant;
    isOpen: boolean;
    onClose: () => void;
}

/** Todas las fotos de una variante, abierta desde la miniatura de la grilla. */
export const VariantImagesModal = ({variant, isOpen, onClose}: Props) => (
    <Modal open={isOpen && !!variant}
           onClose={onClose}
           title={variant ? `${variant.name}${variant.code ? ` (${variant.code})` : ''}` : ''}
           size={'lg'}>
        {!!variant && (
            <div className={styles.imagesGrid}>
                {variant.images.filter((image) => !!image).map((image, index) => (
                    <img className={styles.variantImage}
                         key={index}
                         src={image}
                         alt={`${variant.name} ${index + 1}`}/>
                ))}
            </div>
        )}
    </Modal>
);
