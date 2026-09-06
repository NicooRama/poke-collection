import { Pokemon, PokemonVariant } from "../../collections/collection.interface";
import { usePokeballsMap } from "../../pokeballs/pokeball.hooks";
import { usePokemonBalls } from "../pokemonPokeballs.hooks";
import { findPokemonPokeballs } from "../pokemonPokeballs.utils";
import { PokeballImage } from "../../pokeballs/components/PokeballImage";
import {FlexContainer} from "../../lib/@consus/react-ui/legacy";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faQuestion } from "@fortawesome/free-solid-svg-icons";
import { cx } from "../../shared/styles/cx";
import styles from "./PokemonPokeballsList.module.css";

export interface PokemonPokeballsListProps {
    pokemon: Pokemon;
    variant: PokemonVariant;
    formName?: string | null;
    withBorder?: boolean;
    className?: string;
    onlyBest?: boolean;
}

export const PokemonPokeballsList = ({ pokemon, variant, formName, withBorder = true, className, onlyBest }: PokemonPokeballsListProps) => {
    const [pokemonPokeballs] = usePokemonBalls();
    const [pokeballsMap] = usePokeballsMap();

    const foundPokeballs = findPokemonPokeballs(pokemonPokeballs, pokemon.id, variant, formName);
    const containerClass = cx(styles.container, withBorder && styles.withBorder, className);

    if (!foundPokeballs) {
        if(onlyBest) {
            return undefined;
        }

        return <FlexContainer direction="row" gap="sm" className={containerClass}>
            <FontAwesomeIcon icon={faQuestion} />
        </FlexContainer>
    };

    const pokeballKeys = onlyBest ? foundPokeballs.pokeballKeys.slice(0, 1) : foundPokeballs.pokeballKeys;

    return (
        <FlexContainer direction="row" gap="sm" className={containerClass}>
            {pokeballKeys.map((pokemonPokeball) => (
                <PokeballImage key={pokemonPokeball} pokeball={pokeballsMap.get(pokemonPokeball)!} />
            ))}
        </FlexContainer>
    )
}
