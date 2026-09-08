import {Menu} from 'react-bootstrap-typeahead';
import {Text} from '@consus/react-ui';
import {Pokemon} from '../../../collections/collection.interface';
import {formatName, getPokemonImage} from '../../../pokes/pokemon.utils';
import {PokemonImage} from '../../../pokes/components/PokemonImage/PokemonImage';
import styles from './PokemonTypeaheadMenu.module.css';

export interface PokemonTypeaheadMenuProps {
    results: Pokemon[];
    onClick: (pokemon: Pokemon) => void;
    [key: string]: any;
}

/**
 * El desplegable del buscador de pokémon.
 *
 * ─── Props que no van al DOM ─────────────────────────────────────────────────
 * `react-bootstrap-typeahead` le pasa al `renderMenu` un puñado de props que son
 * de RENDERIZADO y no atributos: `newSelectionPrefix`, `paginationText` y
 * `renderMenuItemChildren`. Al reenviarlas con el spread terminaban en el `<div>`
 * del menú, y React se quejaba tres veces por cada apertura del desplegable
 * ("React does not recognize the `renderMenuItemChildren` prop on a DOM
 * element"). Se descartan acá.
 */
export const PokemonTypeaheadMenu = ({
                                         results,
                                         onClick,
                                         newSelectionPrefix,
                                         paginationText,
                                         renderMenuItemChildren,
                                         ...props
                                     }: PokemonTypeaheadMenuProps) => (
    <div className={styles.menuContainer}>
        <Menu {...props}>
            {results.map((pokemon: Pokemon) => (
                <PokemonTypeaheadListItem key={pokemon.id}
                                          pokemon={pokemon}
                                          onClick={() => onClick(pokemon)}/>
            ))}
        </Menu>
    </div>
);

/*
 * Cada opción es un `<button>` y no un `div onClick`: así se llega con Tab y se
 * activa con Enter. El recorrido con flechas sigue siendo el del typeahead, que
 * no ve estos items porque no son sus `MenuItem`.
 */
const PokemonTypeaheadListItem = ({pokemon, onClick}: {pokemon: Pokemon; onClick: () => void}) => (
    <button type={'button'} className={styles.item} onClick={onClick}>
        <PokemonImage src={getPokemonImage(pokemon, 'normal')} alt={''} size={'small'}/>
        <Text size={'sm'}>{formatName(pokemon.name)}</Text>
    </button>
);
