import {Card, ConfirmationPopoverButton, EditButton, Text, TrashButton} from '@consus/react-ui';
import {Link} from 'react-router-dom';
import {StrUtils} from '@consus/js-utils';
import {TomyVariant} from '../tomyVariant.interface';
import {useIsAdmin} from '../../authentication/role/role.hooks';
import {cx} from '../../shared/styles/cx';
import styles from './TomyVariantCard.module.css';

interface Props {
    variant: TomyVariant;
    editUrl: string;
    onRemove: (id: string) => Promise<any>;
}

export const TomyVariantCard = ({variant, editUrl, onRemove}: Props) => {
    const [isAdmin] = useIsAdmin();
    const image = (variant.images || []).find((current) => !!current);

    return (
        <Card className={styles.styledCard}>
            {image ? <img className={styles.thumb} src={image} alt={variant.variantName}/> : <div className={styles.emptyThumb}/>}
            <Text size={'sm'} weight={'semiBold'} textAlign={'center'}>
                {variant.pokemonNumber ? `#${variant.pokemonNumber} ` : ''}{variant.pokemonName || 'Sin asignar'}
            </Text>
            <Text size={'sm'} textAlign={'center'}>{variant.variantName}</Text>
            <Text className={styles.regionBadge} size={'xxs'} color={'fade'}>
                {variant.region}{variant.formType ? ` · ${StrUtils.firstCapitalize(variant.formType)}` : ''}
            </Text>
            {isAdmin && (
                <div className={cx(styles.buttonsPanel, 'interactive-buttons-panel')}>
                    <Link className={styles.styledLink} to={editUrl}>
                        <EditButton onClick={() => {}} mini variant={'secondary'} size={'sm'}/>
                    </Link>
                    <ConfirmationPopoverButton
                        onAccept={() => onRemove(variant._id as string)}
                        message={'¿Estás seguro que querés eliminar esta variante Tomy?'}
                    >
                        {({onClick}: any) => (
                            <TrashButton onClick={onClick} mini circle={false} size={'sm'}/>
                        )}
                    </ConfirmationPopoverButton>
                </div>
            )}
        </Card>
    );
};
