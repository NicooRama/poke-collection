import {useState} from 'react';
import {Card, Text} from '@consus/react-ui';
import styled from 'styled-components';
import {TomyVariant} from '../tomyVariant.interface';
import {VariantImageFullModal} from '../../home/components/VariantImageFullModal';

const StyledCard = styled(Card)`
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: ${({theme}: any) => theme.spacing.xs}px;
    padding: ${({theme}: any) => theme.spacing.xxs}px;
    height: 100%;
    box-sizing: border-box;

    &:hover {
        .interactive-buttons-panel {
            opacity: 1;
        }
    }
`;

const Thumb = styled.img`
    width: 96px;
    height: 96px;
    object-fit: contain;
    border-radius: 6px;
    background-color: ${({theme}: any) => theme.colors.gray.white};
    cursor: pointer;
`;

const EmptyThumb = styled.div`
    width: 96px;
    height: 96px;
    border-radius: 6px;
    border: 1px dashed ${({theme}: any) => theme.colors.border};
`;

interface Props {
    variant: TomyVariant;
}

export const TomyTinyVariantCard = ({variant}: Props) => {
    const image = (variant.images || []).find((current) => !!current);
    const [modalOpen, setModalOpen] = useState(false);

    return (
        <StyledCard>
            {image
                ? <Thumb src={image} alt={variant.variantName} onClick={() => setModalOpen(true)}/>
                : <EmptyThumb/>}
            <Text size={'xs'} textAlign={'center'}>{variant.variantName}</Text>
            {image && (
                <VariantImageFullModal
                    image={image}
                    title={variant.variantName}
                    isOpen={modalOpen}
                    onClose={() => setModalOpen(false)}
                />
            )}
        </StyledCard>
    );
};
