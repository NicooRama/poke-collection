import {useSingleValueFilter} from '@consus/react-ui';
import {CollectionVariant} from '../../collection.interface';
import {variantIconMap} from '../../collection.utils';
import {objectStatusList, StatusTagList} from '../../../core/components/StatusFilter/StatusTagList';
import styles from './VariantFilter.module.css';

export interface VariantFilterProps {
    variant: CollectionVariant;
    'data-testid'?: string;
}

/** Filtra por el estado de UNA variante de la colección (shadow, lucky, …). */
export const VariantFilter = ({variant, ...props}: VariantFilterProps) => {
    const [status, changeFilter] = useSingleValueFilter(objectStatusList, `variants.${variant.type}`, 'value');

    return (
        <div className={styles.container} data-testid={'variant-filter'} {...props}>
            {/* El icono vivía en `FiltersPanel`, que era un cajón de componentes
                sueltos sin relación entre sí. Acá está donde se usa. */}
            <img className={styles.icon}
                 src={variantIconMap[variant.type as keyof typeof variantIconMap]}
                 alt={variant.name}
                 title={variant.name}/>
            <StatusTagList selected={status?.value ?? ''} onChange={(next) => changeFilter()(next)} size={'xs'}/>
        </div>
    );
};
