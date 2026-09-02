import {useState} from 'react';
import {Card, Text} from '@consus/react-ui';
import {TomyVariant} from '../tomyVariant.interface';
import {VariantImageFullModal} from '../../home/components/VariantImageFullModal';
import styles from './TomyTinyVariantCard.module.css';

interface Props {
    variant: TomyVariant;
}

export const TomyTinyVariantCard = ({variant}: Props) => {
    const image = (variant.images || []).find((current) => !!current);
    const [modalOpen, setModalOpen] = useState(false);

    return (
        <Card className={styles.styledCard}>
            {image
                ? <img className={styles.thumb} src={image} alt={variant.variantName} onClick={() => setModalOpen(true)}/>
                : <div className={styles.emptyThumb}/>}
            <Text size={'xs'} textAlign={'center'}>{variant.variantName}</Text>
            {image && (
                <VariantImageFullModal
                    image={image}
                    title={variant.variantName}
                    isOpen={modalOpen}
                    onClose={() => setModalOpen(false)}
                />
            )}
        </Card>
    );
};
