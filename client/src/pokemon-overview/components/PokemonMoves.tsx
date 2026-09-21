import {useMemo} from 'react';
import {Text} from '@consus/react-ui';
import {formatName} from '../../pokes/pokemon.utils';
import {PokemonOverview} from '../pokemonOverview.interface';
import {display, moveMethodLabel} from '../pokemonOverview.utils';
import styles from './PokemonMoves.module.css';

/* Por nivel primero —es lo que se aprende solo—, después el resto. */
const methodOrder: Record<string, number> = {'level-up': 0, 'machine': 1, 'egg': 2, 'tutor': 3};

/**
 * Los movimientos que puede aprender, con cómo y a qué nivel.
 *
 * Cada fila es del juego MÁS NUEVO en el que se aprende ese movimiento: la
 * PokeAPI repite cada uno una vez por juego y el servidor se queda con el más
 * reciente. Por eso la columna del juego: un movimiento que se dejó de poder
 * aprender aparece con el último juego en que se podía, no se esconde.
 */
export const PokemonMoves = ({moves}: {moves: PokemonOverview['moves']}) => {
    const sorted = useMemo(() => [...moves].sort((a, b) => {
        const byMethod = (methodOrder[a.method ?? ''] ?? 9) - (methodOrder[b.method ?? ''] ?? 9);
        if (byMethod !== 0) return byMethod;
        if (a.method === 'level-up') return (a.level ?? 0) - (b.level ?? 0);
        return a.name.localeCompare(b.name);
    }), [moves]);

    if (sorted.length === 0) return <Text size={'sm'} color={'muted'}>La PokeAPI no registra movimientos para este pokémon.</Text>;

    return (
        <div className={styles.scroll}>
            <table className={styles.table}>
                <thead>
                    <tr>
                        <th scope={'col'}>Movimiento</th>
                        <th scope={'col'}>Cómo</th>
                        <th scope={'col'}>Juego</th>
                        <th scope={'col'}>Nivel</th>
                    </tr>
                </thead>
                <tbody>
                    {sorted.map((move) => (
                        <tr key={move.name}>
                            <td>{formatName(move.name)}</td>
                            <td>{moveMethodLabel(move.method)}</td>
                            <td className={styles.game}>{display(move.versionGroup)}</td>
                            {/* Nivel 0 es "no se aprende por nivel", no "a nivel cero". */}
                            <td>{move.method === 'level-up' && move.level ? move.level : '—'}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};
