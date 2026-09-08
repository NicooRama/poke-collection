import React from 'react';
import {MinusButton, PlusButton, SkeletonLoader, SkeletonText, Text, useOriginalDimensions} from '@consus/react-ui';
import {cx} from '../../../../../shared/styles/cx';
import styles from './StockControls.module.css';

export interface StockControlsProps {
    quantity: number;
    onSubtractQuantity: () => void;
    onAddQuantity: () => void;
    showControls?: boolean;
    showQuantity?: boolean;
    canUpdate?: boolean;
    loading?: boolean;
    className?: string;
    'data-testid'?: string;
}

/**
 * Sumar y restar cantidad de algo.
 *
 * `MinusButton` sale de la librería; antes venía del shim de compatibilidad como
 * `SubstractButton`, que era el nombre de v4. Los dos botones son sólo un icono,
 * así que necesitan `aria-label`: sin él un lector anuncia dos botones sin
 * nombre y no hay forma de saber cuál suma.
 */
export const StockControls = ({
                                  onAddQuantity,
                                  onSubtractQuantity,
                                  quantity,
                                  showControls = true,
                                  canUpdate = true,
                                  loading = false,
                                  showQuantity = true,
                                  className,
                                  ...props
                              }: StockControlsProps) => {
    // La libreria se compila contra los tipos de React 19, donde RefObject<T> admite
    // null; @types/react 18 no. El cast acota esa diferencia solo aca.
    const {ref, originalWidth} = useOriginalDimensions();

    return (
        <div {...props} className={cx(styles.container, className)}>
            {showControls && (
                <MinusButton variant={'solid'}
                             onClick={onSubtractQuantity}
                             data-testid={'subtract-button'}
                             aria-label={'Restar uno'}
                             disabled={!canUpdate || loading || quantity === 0}
                             mini={true}/>
            )}

            {showQuantity && (
                <SkeletonLoader loading={loading} skeleton={<SkeletonText size={'lg'} width={originalWidth}/>}>
                    <Text className={cx(styles.quantityText, 'quantity-text')}
                          size={'lg'}
                          weight={'semiBold'}
                          ref={ref as React.RefObject<HTMLElement>}>
                        {quantity}
                    </Text>
                </SkeletonLoader>
            )}

            {showControls && (
                <PlusButton variant={'solid'}
                            data-testid={'add-button'}
                            onClick={onAddQuantity}
                            aria-label={'Sumar uno'}
                            disabled={!canUpdate || loading}
                            mini={true}/>
            )}
        </div>
    );
};
