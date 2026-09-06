import {useState} from 'react';
import {ChipGroup, ToggleChip} from '@consus/react-ui';
import {CollectionVariant} from '../../collection.interface';
import {variantIconMap} from '../../collection.utils';
import styles from './ViewVariantsPanel.module.css';

export interface ViewVariantsPanelProps {
    variants: CollectionVariant[];
    onVariantChange: (variant?: CollectionVariant) => void;
    className?: string;
}

/**
 * Qué variante se está marcando: la normal, o una de las de la colección
 * (shadow, purificado, lucky…).
 *
 * ─── Por qué dejó de ser un riel flotante ────────────────────────────────────
 * Era un `position: absolute` en `left: -90px`, o sea colgando FUERA del ancho
 * de la página, y un `@media (max-width: 991px) { display: none }` lo hacía
 * desaparecer del todo. En un teléfono la función no existía; en un monitor
 * angosto se superponía con el contenido.
 *
 * Como chips en el encabezado se ve igual en las dos, y queda al lado de los
 * otros filtros, que es de lo que se trata.
 */
export const ViewVariantsPanel = ({variants, onVariantChange, className}: ViewVariantsPanelProps) => {
    const [active, setActive] = useState<CollectionVariant | undefined>(undefined);

    const handleClick = (variant: CollectionVariant) => {
        const next = active === variant ? undefined : variant;
        setActive(next);
        onVariantChange(next);
    };

    return (
        <ChipGroup label={'Variante a marcar'} scrollOnMobile={true} className={className}
                   data-testid={'view-variants-panel'}>
            {variants.map((variant) => (
                <ToggleChip key={variant.type}
                            label={variant.name}
                            selected={active === variant}
                            title={variant.description || variant.name}
                            onClick={() => handleClick(variant)}
                            leading={<img className={styles.icon}
                                          src={variantIconMap[variant.type as keyof typeof variantIconMap]}
                                          alt={''}/>}/>
            ))}
        </ChipGroup>
    );
};
