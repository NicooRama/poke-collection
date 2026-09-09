import {Select} from '@consus/react-ui';
import {PlayableGame} from '../game.interface';
import styles from './GameSelect.module.css';

interface Props {
    games: PlayableGame[];
    selected?: PlayableGame;
    onSelect: (game: PlayableGame) => void;
    /** El comparador tiene varios selectores y los numera ("Juego 2"). */
    label?: string;
    placeholder?: string;
    /** Muestra sólo el nombre; sin esto agrega la pokédex al lado. */
    compact?: boolean;
}

/**
 * Elegir un juego.
 *
 * ─── Por qué ya no es un popover propio ──────────────────────────────────────
 * Era `GameSelectButton`: 200 líneas de styled-components con su propio trigger,
 * su propio menú absoluto, un `useEffect` con `mousedown` en `document` para
 * cerrarlo al clickear afuera, y nada de teclado — no se abría con Enter, no se
 * recorría con flechas, no cerraba con Escape y no tenía ni `aria-expanded` ni
 * `role="listbox"`. El `Select` de la librería trae todo eso resuelto.
 *
 * La pokébola naranja dibujada con dos divs también se fue: era decoración que
 * no distinguía un juego de otro, porque era la misma para los cinco.
 */
export const GameSelect = ({games, selected, onSelect, label = 'Juego', placeholder = 'Elegí un juego', compact}: Props) => (
    <Select className={styles.select}
            aria-label={label}
            items={games}
            selected={selected ?? null}
            placeholder={placeholder}
            onChange={onSelect}
            render={(game: PlayableGame) => (compact ? game.name : `${game.name} · ${game.pokedexName}`)}/>
);
