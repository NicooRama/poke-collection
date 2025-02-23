import React from 'react';
import styled from 'styled-components';
import {
    mobileMediaQuery,
    PlusButton,
    SkeletonLoader,
    SkeletonText,
    SubstractButton,
    Text,
    useOriginalDimensions
} from "@consus/react-ui";

const Container = styled.div`
  display: flex;
  align-items: center;
  gap: ${({theme}: any) => theme.spacing.xxs}px;

  ${mobileMediaQuery} {
    button.secondary {
      //background-color: white;
    }
  }
`

const QuantityText = styled(Text)`
  min-width: 24px;
  text-align: center;
  flex-shrink: 0;

  ${mobileMediaQuery} {
    font-size: ${({theme}: any) => theme.font.size.md}px;
  }
`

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
    const {ref, originalWidth} = useOriginalDimensions();

    return (<Container {...props}>
        {
            showControls && <SubstractButton variant={'primary'}
                                             onClick={onSubtractQuantity}
                                             data-testid={'subtract-button'}
                                             disabled={!canUpdate || loading || quantity === 0}
                                             mini={true}
            />
        }
        {
            showQuantity && <SkeletonLoader loading={loading} skeleton={<SkeletonText size={'lg'} width={originalWidth}/>}>
                <QuantityText size={'lg'} weight={'semiBold'} href={ref}
                              className={'quantity-text'}>{quantity}</QuantityText>
            </SkeletonLoader>
        }
        {
            showControls && <PlusButton variant={'primary'}
                                        data-testid={'add-button'}
                                        onClick={onAddQuantity}
                                        disabled={!canUpdate || loading}
                                        mini={true}
            />
        }
    </Container>)
};
