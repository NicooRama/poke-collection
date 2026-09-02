import {ComponentPropsWithoutRef} from "react";
import {Position} from "../../../groups/group.interface";
import {cx} from "../../../shared/styles/cx";
import status from "../../../shared/styles/status.module.css";
import styles from "./PokemonCardContainer.module.css";

export interface PokemonCardContainerProps extends ComponentPropsWithoutRef<'div'> {
    position?: Position;
    /** Estado de coleccion; define el color de fondo via los tokens de `status.module.css`. */
    status?: string;
    withMarginsFix?: boolean;
}

export const PokemonCardContainer = ({
                                         position,
                                         status: statusValue,
                                         withMarginsFix = true,
                                         className,
                                         ...props
                                     }: PokemonCardContainerProps) => (
    <div {...props}
         data-position={position}
         data-status={statusValue}
         className={cx(status.status, styles.container, withMarginsFix && styles.marginsFix, className)}/>
);
