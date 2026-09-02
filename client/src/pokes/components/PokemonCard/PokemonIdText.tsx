import {ComponentProps} from "react";
import {Text} from "@consus/react-ui";
import {cx} from "../../../shared/styles/cx";
import styles from "./PokemonIdText.module.css";

export const PokemonId = ({className, ...props}: ComponentProps<typeof Text>) => (
    <Text size={'xxs'} {...props} className={cx(styles.pokemonId, className)}/>
);
