import {ComponentPropsWithoutRef} from "react";
import {cx} from "../../../shared/styles/cx";
import styles from "./SpecialVariantImage.module.css";

export interface SpecialVariantImageProps extends ComponentPropsWithoutRef<'img'> {
    on?: boolean;
}

export const SpecialVariantImage = ({on, className, ...props}: SpecialVariantImageProps) => (
    <img {...props} data-on={on || undefined} className={cx(styles.image, className)}/>
);

export const IsFromGoImage = ({className, ...props}: SpecialVariantImageProps) => (
    <SpecialVariantImage {...props} className={cx(styles.fromGo, className)}/>
);

export const IsAlphaImage = ({className, ...props}: SpecialVariantImageProps) => (
    <SpecialVariantImage {...props} className={cx(styles.alpha, className)}/>
);
