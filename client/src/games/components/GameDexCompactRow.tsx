import {Card, Checkbox, Heading, Text} from '@consus/react-ui';
import {GameDexEntry} from '../game.interface';
import {encounterMethodLabel, evolutionDescription} from '../game.messages';
import {dexNumber} from './GameDexCard';
import styles from './GameDexCompactRow.module.css';

interface Props {
    entry: GameDexEntry;
    /** Sin sesión no hay progreso que marcar: ni check ni click en la fila. */
    canTrack?: boolean;
    onToggle: (pokemonId: number, caught: boolean) => void;
}

const summaryOf = (entry: GameDexEntry) => {
    const best = entry.encounters[0];
    if (best) {
        const level = best.minLevel === best.maxLevel ? `Niv ${best.minLevel}` : `Niv ${best.minLevel}-${best.maxLevel}`;
        return `${encounterMethodLabel(best.method)} · ${level} · ${best.chance}%`;
    }
    if (entry.evolvesFrom) {
        return `Evoluciona de ${entry.evolvesFrom.fromPokemonName} ${evolutionDescription(entry.evolvesFrom)}`;
    }
    return 'Sin vía conocida';
};

/**
 * Una línea del modo "Agrupar por ubicación": el pokémon sin su detalle.
 *
 * ─── Por qué la fila ya no es clickeable ─────────────────────────────────────
 * Tenía `onClick` en el `div` de la fila entera, además del check. Un `div` con
 * `onClick` no se alcanza con el teclado ni se anuncia como nada, así que la
 * única forma real de marcar era el mouse — y encima el área clickeable incluía
 * el nombre, que uno esperaría poder seleccionar. Ahora marca el `Checkbox`, que
 * es un control de verdad y ya cubre su propia etiqueta.
 */
export const GameDexCompactRow = ({entry, canTrack = true, onToggle}: Props) => (
    <Card as={'article'}
          padding={'sm'}
          data-caught={entry.caught || undefined}
          className={styles.row}>
        {canTrack && (
            <Checkbox checked={entry.caught}
                      onChange={(checked) => onToggle(entry.pokemonId, checked)}
                      aria-label={`${entry.pokemonName} conseguido`}/>
        )}

        <img className={styles.sprite} src={entry.image.normal} alt={''} loading={'lazy'}/>

        <div className={styles.info}>
            <Heading level={4} size={'xs'} className={styles.name}>{entry.pokemonName}</Heading>
            <Text size={'xs'} color={'muted'} lines={1}>{summaryOf(entry)}</Text>
        </div>

        <Text size={'xs'} color={'fade'} className={styles.number}>{dexNumber(entry.entryNumber)}</Text>
    </Card>
);
