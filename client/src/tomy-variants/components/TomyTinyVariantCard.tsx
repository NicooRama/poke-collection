import {useState} from 'react';
import {Text} from '@consus/react-ui';
import {TomyVariant} from '../tomyVariant.interface';
import {VariantImageFullModal} from '../../home/components/VariantImageFullModal';
import styles from './TomyTinyVariantCard.module.css';

interface Props {
    variant: TomyVariant;
}

/**
 * Una variante ya cargada del mismo pokémon, para no repetirla al dar de alta.
 *
 * Es una fila y no una tarjeta: van varias en una columna angosta al costado del
 * formulario, y con el chrome de una `Card` cada una la lista se lee como si
 * compitiera con el formulario en vez de acompañarlo.
 */
export const TomyTinyVariantCard = ({variant}: Props) => {
    const image = (variant.images || []).find((current) => !!current);
    const [modalOpen, setModalOpen] = useState(false);

    return (
        <div className={styles.row}>
            {image ? (
                /* Un `<button>` de verdad: abre la foto completa, así que tiene
                   que alcanzarlo el teclado y anunciarse como algo que se activa. */
                <button type={'button'}
                        className={styles.thumbButton}
                        title={`Ver ${variant.variantName} en grande`}
                        onClick={() => setModalOpen(true)}>
                    <img className={styles.thumb} src={image} alt={variant.variantName}/>
                </button>
            ) : (
                <div className={styles.emptyThumb} aria-hidden={true}/>
            )}

            <Text size={'xs'} lines={2}>{variant.variantName}</Text>

            {image && (
                <VariantImageFullModal image={image}
                                       title={variant.variantName}
                                       isOpen={modalOpen}
                                       onClose={() => setModalOpen(false)}/>
            )}
        </div>
    );
};
