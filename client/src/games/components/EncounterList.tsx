import {useState} from 'react';
import {Badge, Button, Text} from '@consus/react-ui';
import {faMoon, faSun} from '@fortawesome/free-solid-svg-icons';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {conditionKind, VISIBLE_ENCOUNTERS} from '../game.design';
import {GameDexEntry} from '../game.interface';
import {encounterMethodLabel, evolutionDescription, visibleConditions} from '../game.messages';
import styles from './EncounterList.module.css';

interface Props {
    entry: GameDexEntry;
}

const levelRange = (min: number, max: number) => (min === max ? `Niv ${min}` : `Niv ${min}-${max}`);

/**
 * Dónde aparece el pokémon en este juego, con el nivel y la probabilidad de cada
 * lugar.
 *
 * ─── Qué cambió ──────────────────────────────────────────────────────────────
 * · Los chips de condición ya no llegan con el color calculado en JS. Ahora
 *   `conditionKind` devuelve qué clase de condición es y el color lo pone el CSS
 *   con tokens, que es lo que hace que se den vuelta en tema oscuro.
 * · Los iconos de sol y luna eran dos SVG escritos a mano acá adentro; son los
 *   mismos de FontAwesome que usa el resto de la app.
 * · "Ver N más" es un `Button` de la librería en vez de un botón dibujado con
 *   tres colores de la paleta vieja.
 */
export const EncounterList = ({entry}: Props) => {
    const [expanded, setExpanded] = useState(false);
    const {encounters, evolvesFrom} = entry;

    const shown = expanded ? encounters : encounters.slice(0, VISIBLE_ENCOUNTERS);
    const hidden = encounters.length - VISIBLE_ENCOUNTERS;

    return (
        <div className={styles.detail}>
            {shown.map((encounter, index) => (
                <div className={styles.row} key={`${encounter.locationSlug}-${encounter.method}-${index}`}>
                    <div className={styles.place}>
                        <Text size={'sm'} weight={'semiBold'} className={styles.placeName}>{encounter.location}</Text>

                        {visibleConditions(encounter.conditions).map((condition) => {
                            const kind = conditionKind(condition);
                            return (
                                <span className={styles.chip} data-kind={kind} key={condition}>
                                    {kind === 'day' && <FontAwesomeIcon icon={faSun}/>}
                                    {kind === 'night' && <FontAwesomeIcon icon={faMoon}/>}
                                    {condition}
                                </span>
                            );
                        })}
                    </div>

                    <Text size={'xs'} color={'muted'} className={styles.meta}>
                        {encounterMethodLabel(encounter.method)} · {levelRange(encounter.minLevel, encounter.maxLevel)}
                    </Text>

                    <Text size={'xs'} weight={'semiBold'} className={styles.chance}>{encounter.chance}%</Text>
                </div>
            ))}

            {hidden > 0 && (
                <Button type={'button'}
                        variant={'ghost'}
                        size={'sm'}
                        className={styles.more}
                        onClick={() => setExpanded(!expanded)}>
                    {expanded ? 'Ver menos' : `Ver ${hidden} ubicaci${hidden === 1 ? 'ón' : 'ones'} más`}
                </Button>
            )}

            {!!evolvesFrom && (
                <div className={styles.evolution}>
                    <Badge intent={'info'} variant={'soft'} size={'sm'}>Evolución</Badge>
                    <Text size={'xs'} color={'muted'}>
                        Evoluciona de {evolvesFrom.fromPokemonName} {evolutionDescription(evolvesFrom)}
                    </Text>
                </div>
            )}
        </div>
    );
};
