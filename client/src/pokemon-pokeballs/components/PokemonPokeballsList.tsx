import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {faQuestion} from '@fortawesome/free-solid-svg-icons';
import {Pokemon, PokemonVariant} from '../../collections/collection.interface';
import {usePokeballsMap} from '../../pokeballs/pokeball.hooks';
import {usePokemonBalls} from '../pokemonPokeballs.hooks';
import {findPokemonPokeballs} from '../pokemonPokeballs.utils';
import {PokeballImage} from '../../pokeballs/components/PokeballImage';
import {cx} from '../../shared/styles/cx';
import styles from './PokemonPokeballsList.module.css';

export interface PokemonPokeballsListProps {
    pokemon: Pokemon;
    variant: PokemonVariant;
    formName?: string | null;
    withBorder?: boolean;
    className?: string;
    /** Sólo la primera, la recomendada. Sin asociación no dibuja nada. */
    onlyBest?: boolean;
}

export const PokemonPokeballsList = ({
                                         pokemon,
                                         variant,
                                         formName,
                                         withBorder = true,
                                         className,
                                         onlyBest,
                                     }: PokemonPokeballsListProps) => {
    const [pokemonPokeballs] = usePokemonBalls();
    const [pokeballsMap] = usePokeballsMap();

    const found = findPokemonPokeballs(pokemonPokeballs, pokemon.id, variant, formName);
    const containerClass = cx(styles.container, withBorder && styles.withBorder, className);

    if (!found) {
        if (onlyBest) return null;

        return (
            <div className={containerClass} title={'Sin pokeballs asignadas'}>
                <FontAwesomeIcon icon={faQuestion}/>
            </div>
        );
    }

    const keys = onlyBest ? found.pokeballKeys.slice(0, 1) : found.pokeballKeys;

    return (
        <div className={containerClass}>
            {keys.map((key) => {
                const pokeball = pokeballsMap.get(key);
                /* El catálogo y las asociaciones son dos pedidos distintos: una
                   clave puede quedar sin pokeball si se borró del catálogo. */
                return pokeball ? <PokeballImage key={key} pokeball={pokeball}/> : null;
            })}
        </div>
    );
};
