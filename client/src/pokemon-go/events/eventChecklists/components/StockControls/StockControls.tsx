import React from 'react';
import {PlusButton, SkeletonLoader, SkeletonText, Text, useOriginalDimensions} from "@consus/react-ui";
import {SubstractButton} from "../../../../../lib/@consus/react-ui/legacy";
import styles from './StockControls.module.css';
import {cx} from '../../../../../shared/styles/cx';

export interface StockControlsProps {
    quantity: number;
    onSubtractQuantity: () => void;
    onAddQuantity: () => void;
    showControls?: boolean;
    showQuantity?: boolean;
    canUpdate?: boolean;
    loading?: boolean;
    "data-testid"?: string;

    [props: string]: any;
}

export const StockControls: React.FC<StockControlsProps> = ({
                                                                onAddQuantity,
                                                                onSubtractQuantity,
                                                                quantity,
                                                                showControls = true,
                                                                canUpdate = true, //in stock
                                                                loading = false,
                                                                showQuantity = true,
                                                                ...props
                                                            }) => {
    // La libreria se compila contra los tipos de React 19, donde RefObject<T> admite
    // null; @types/react 18 no. El cast acota esa diferencia solo aca.
    const {ref, originalWidth} = useOriginalDimensions();
    return (<div {...props} className={cx(styles.container, (props as {className?: string}).className)}>
        {
            showControls && <SubstractButton variant={'solid'}
                                             onClick={onSubtractQuantity}
                                             data-testid={'subtract-button'}
                                             disabled={!canUpdate || loading || quantity === 0}
                                             mini={true}
            />
        }
        {
            showQuantity && <SkeletonLoader loading={loading} skeleton={<SkeletonText size={'lg'} width={originalWidth}/>}>
                <Text className={cx(styles.quantityText, 'quantity-text')} size={'lg'} weight={'semiBold'} ref={ref as React.RefObject<HTMLElement>}>{quantity}</Text>
            </SkeletonLoader>
        }
        {
            showControls && <PlusButton variant={'solid'}
                                        data-testid={'add-button'}
                                        onClick={onAddQuantity}
                                        disabled={!canUpdate || loading}
                                        mini={true}
            />
        }
    </div>)
};
