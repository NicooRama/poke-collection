import {useState} from 'react';
import {Badge, Card, Heading, Overline} from '@consus/react-ui';
import {Status, Variant} from '../../groups/group.interface';
import {statusIntent, statusToDisplay} from '../pokemon.utils';
import {StatusChips} from '../../core/components/StatusFilter/StatusChips';
import {VariantImageFullModal} from './VariantImageFullModal';
import {cx} from '../../shared/styles/cx';
import statusStyles from '../../shared/styles/status.module.css';
import styles from './PokemonVariantsDetails.module.css';

interface Props {
    variants: Variant[];
    onStatusChange?: (variant: Variant, status: Status) => void;
}

const titleOf = (variant: Variant) => `${variant.name}${variant.code ? ` (${variant.code})` : ''}`;

/**
 * Las variantes Tomy de una figura, con su estado y sus fotos.
 *
 * ─── Por qué el estado son chips y no la lista de tags ───────────────────────
 * `StatusTagList` pinta los cuatro estados de cuatro colores y marca el elegido
 * con MÁS color. Con una variante ya costaba ver cuál estaba activo; con seis, el
 * modal eran veinticuatro botones de colores y no se leía nada. `StatusChips`
 * deja el color en un punto y usa el realce normal de la librería para el
 * elegido: dos señales separadas en vez de una sobrecargada.
 *
 * ─── Por qué las fotos se achicaron ──────────────────────────────────────────
 * Eran de 150px y cada variante trae hasta cuatro: seis variantes hacían un
 * modal de varias pantallas de alto. A 92px entran las cuatro en un renglón y se
 * siguen distinguiendo; para verla de verdad está el click, que ya abría la foto
 * completa.
 */
export const PokemonVariantsDetails = ({variants, onStatusChange}: Props) => {
    const [viewedImage, setViewedImage] = useState<{src: string; title: string} | undefined>(undefined);

    const visibleVariants = (variants || [])
        .filter((variant) => variant.images && variant.images.some((image) => !!image));

    if (visibleVariants.length === 0) return null;

    return (
        <div className={styles.container}>
            <Overline tag={'h3'}>Variantes</Overline>

            {visibleVariants.map((variant) => (
                <Card as={'section'} key={variant.variantId} className={styles.variantRow}>
                    <div className={styles.variantHeader}>
                        <Heading level={4} size={'sm'}>{titleOf(variant)}</Heading>
                        {/* Sin permiso de edición el estado es sólo un dato: una
                            pastilla, no cuatro botones que no hacen nada. */}
                        {!onStatusChange && (
                            <Badge intent={statusIntent(variant.status)}
                                   variant={'soft'}
                                   size={'sm'}
                                   dot={true}
                                   data-status={variant.status}
                                   className={cx(statusStyles.status, statusStyles.badge)}>
                                {statusToDisplay(variant.status)}
                            </Badge>
                        )}
                    </div>

                    {onStatusChange && (
                        <StatusChips label={`Estado de ${variant.name}`}
                                     selected={variant.status}
                                     onChange={(status) => status && onStatusChange(variant, status)}/>
                    )}

                    <div className={styles.images}>
                        {variant.images.filter((image) => !!image).map((image, index) => (
                            <button type={'button'}
                                    key={index}
                                    className={styles.imageButton}
                                    title={`Ver ${titleOf(variant)} en grande`}
                                    onClick={() => setViewedImage({src: image, title: titleOf(variant)})}>
                                <img className={styles.variantImage} src={image} alt={`${variant.name} ${index + 1}`}/>
                            </button>
                        ))}
                    </div>
                </Card>
            ))}

            <VariantImageFullModal image={viewedImage?.src}
                                   title={viewedImage?.title}
                                   isOpen={!!viewedImage}
                                   onClose={() => setViewedImage(undefined)}/>
        </div>
    );
};
