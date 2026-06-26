import {Card, Text} from '@consus/react-ui';
import styled from 'styled-components';
import {TomyVariant} from '../tomyVariant.interface';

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

    return (
        <StyledCard>
            {image ? <Thumb src={image} alt={variant.variantName}/> : <EmptyThumb/>}
            <Text size={'xs'} textAlign={'center'}>{variant.variantName}</Text>
        </StyledCard>
    );
};
