import {Card, ConfirmationPopoverButton, EditButton, Text, TrashButton} from '@consus/react-ui';
import styled from 'styled-components';
import {Link} from 'react-router-dom';
import {StrUtils} from '@consus/js-utils';
import {TomyVariant} from '../tomyVariant.interface';
import {useIsAdmin} from '../../authentication/role/role.hooks';

const StyledCard = styled(Card)`
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: ${({theme}: any) => theme.spacing.xs}px;
    padding: ${({theme}: any) => theme.spacing.sm}px;
    height: 100%;
    box-sizing: border-box;

    &:hover {
        .interactive-buttons-panel {
            opacity: 1;
        }
    }
`;

const ButtonsPanel = styled.div`
    opacity: 0;
    position: absolute;
    top: 8px;
    right: 8px;
    display: flex;
    gap: ${({theme}: any) => theme.spacing.xs}px;
    align-items: center;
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

const RegionBadge = styled(Text)`
    text-transform: uppercase;
    letter-spacing: 0.04em;
`;

const StyledLink = styled(Link)`
    text-decoration: none;
`;

interface Props {
    variant: TomyVariant;
    editUrl: string;
    onRemove: (id: string) => Promise<any>;
}

export const TomyVariantCard = ({variant, editUrl, onRemove}: Props) => {
    const [isAdmin] = useIsAdmin();
    const image = (variant.images || []).find((current) => !!current);

    return (
        <StyledCard>
            {image ? <Thumb src={image} alt={variant.variantName}/> : <EmptyThumb/>}
            <Text size={'sm'} weight={'semiBold'} textAlign={'center'}>
                {variant.pokemonNumber ? `#${variant.pokemonNumber} ` : ''}{variant.pokemonName || 'Sin asignar'}
            </Text>
            <Text size={'sm'} textAlign={'center'}>{variant.variantName}</Text>
            <RegionBadge size={'xxs'} color={'fade'}>
                {variant.region}{variant.formType ? ` · ${StrUtils.firstCapitalize(variant.formType)}` : ''}
            </RegionBadge>
            {isAdmin && (
                <ButtonsPanel className={'interactive-buttons-panel'}>
                    <StyledLink to={editUrl}>
                        <EditButton onClick={() => {}} mini/>
                    </StyledLink>
                    <ConfirmationPopoverButton
                        onAccept={() => onRemove(variant._id as string)}
                        message={'¿Estás seguro que querés eliminar esta variante Tomy?'}
                    >
                        {({onClick}: any) => (
                            <TrashButton onClick={onClick} mini circle={false} variant={'primary'}/>
                        )}
                    </ConfirmationPopoverButton>
                </ButtonsPanel>
            )}
        </StyledCard>
    );
};
