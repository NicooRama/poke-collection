import {ComponentProps, ComponentPropsWithoutRef} from "react";
import {Card, CheckOptionsSlider, useIsMobile} from "@consus/react-ui";
import {cx} from "../../shared/styles/cx";
import styles from "./filter.module.css";

type DivProps = ComponentPropsWithoutRef<'div'>;

export const FilterVariantContainer = ({className, ...props}: DivProps) => (
    <div {...props} className={cx(styles.filterVariantContainer, className)}/>
);

export const FilterContainer = ({className, ...props}: DivProps) => (
    <div {...props} className={cx(styles.filterContainer, className)}/>
);

export const FilterImage = ({className, ...props}: ComponentPropsWithoutRef<'img'>) => (
    <img {...props} className={cx(styles.filterImage, className)}/>
);

export interface FilterCardProps extends ComponentProps<typeof Card> {
    active?: boolean;
}

export const FilterCard = ({active, className, ...props}: FilterCardProps) => (
    <Card {...props} data-active={active || undefined} className={cx(styles.filterCard, className)}/>
);

export const ImageFilterCard = ({className, ...props}: FilterCardProps) => (
    <FilterCard {...props} className={cx(styles.imageFilterCard, className)}/>
);

type CheckOptionsSliderProps<T> = ComponentProps<typeof CheckOptionsSlider<T>>;

/**
 * `CheckOptionsSlider` no declara `className` en sus props, pero su rest se
 * spreadea sobre `OptionsSliderContainer`, que es un div y si lo acepta. El
 * cast acota esa diferencia entre el tipo publico y el runtime.
 */
export function StyledCheckOptionsSlider<T>({className, ...props}: CheckOptionsSliderProps<T> & {className?: string}) {
    /*
     * `wrap` va como PROP y no como CSS: `OptionsSliderContainer` resuelve el
     * layout a un `style` inline (`flex-flow`), que le gana a cualquier clase.
     * En escritorio las opciones envuelven; en mobile el carrusel scrollea.
     */
    const isMobile = useIsMobile();
    const extra = {
        className: cx(styles.checkOptionsSlider, className),
        wrap: isMobile ? 'nowrap' : 'wrap',
    } as Partial<CheckOptionsSliderProps<T>>;
    return <CheckOptionsSlider {...props} {...extra}/>;
}

export const SliderContainer = ({size, className, ...props}: DivProps & {size?: 'medium' | 'large'}) => (
    <div {...props} className={cx(styles.sliderContainer, size === 'large' && styles.sliderContainerLarge, className)}/>
);
