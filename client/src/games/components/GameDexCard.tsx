import {Badge, Card, Checkbox, Heading, Text} from '@consus/react-ui';
import {faYoutube} from '@fortawesome/free-brands-svg-icons';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {GameDexEntry} from '../game.interface';
import {encounterMethodLabel} from '../game.messages';
import {EncounterList} from './EncounterList';
import styles from './GameDexCard.module.css';

interface Props {
    entry: GameDexEntry;
    gameName?: string;
    /** Sin sesión no hay progreso que marcar, así que el check no se dibuja. */
    canTrack?: boolean;
    onToggle: (pokemonId: number, caught: boolean) => void;
}

export const dexNumber = (entryNumber: number) => `#${String(entryNumber).padStart(3, '0')}`;

const youtubeSearchUrl = (pokemonName: string, gameName?: string) =>
    `https://www.youtube.com/results?search_query=${encodeURIComponent(
        `How to get ${pokemonName} in Pokemon ${gameName ?? 'Pokemon'}`)}`;

/**
 * Una entrada del pokédex de un juego.
 *
 * ─── Qué cambió ──────────────────────────────────────────────────────────────
 * · La marca de conseguido es un `Checkbox` de verdad. Era un `div` con
 *   `onClick` y un tilde en SVG: no se alcanzaba con el teclado, no se anunciaba
 *   como casilla y no decía qué marcaba.
 * · El nombre es un `<h3>`. Era un `span` en 17px y bold — se veía como título
 *   pero no lo era, así que la grilla no tenía estructura para un lector.
 * · El enlace a YouTube dice a dónde va y que abre en otra pestaña; el icono es
 *   el de la marca en vez de un SVG copiado a mano.
 * · Los colores salen de tokens: la tarjeta era blanca fija con bordes en hex,
 *   así que en tema oscuro quedaba un rectángulo blanco en una app negra.
 */
export const GameDexCard = ({entry, gameName, canTrack = true, onToggle}: Props) => {
    const best = entry.encounters[0];

    return (
        <Card as={'article'}
              padding={'none'}
              data-caught={entry.caught || undefined}
              className={styles.card}>
            <div className={styles.head}>
                {canTrack && (
                    <Checkbox checked={entry.caught}
                              onChange={(checked) => onToggle(entry.pokemonId, checked)}
                              aria-label={`${entry.pokemonName} conseguido`}/>
                )}

                <img className={styles.sprite}
                     src={entry.image.normal}
                     alt={''}
                     loading={'lazy'}/>

                <div className={styles.info}>
                    <div className={styles.nameRow}>
                        <Heading level={3} size={'sm'} className={styles.name}>{entry.pokemonName}</Heading>
                        <Text size={'xs'} color={'fade'} className={styles.number}>{dexNumber(entry.entryNumber)}</Text>

                        <a className={styles.youtube}
                           href={youtubeSearchUrl(entry.pokemonName, gameName)}
                           target={'_blank'}
                           rel={'noreferrer'}
                           title={`Cómo conseguir ${entry.pokemonName}${gameName ? ` en ${gameName}` : ''} en YouTube (se abre en otra pestaña)`}>
                            <FontAwesomeIcon icon={faYoutube}/>
                        </a>
                    </div>

                    <div className={styles.headline}>
                        {/* Resumen de una línea: la mejor ubicación, o el hecho de
                            que sólo se consigue evolucionando. */}
                        <Badge intent={best ? 'warning' : 'info'} variant={'soft'} size={'sm'}>
                            {best ? best.location : 'No aparece salvaje'}
                        </Badge>
                        {!!best && (
                            <Text size={'xs'} color={'muted'} className={styles.headlineMeta}>
                                {encounterMethodLabel(best.method)} · {best.chance}%
                            </Text>
                        )}
                    </div>
                </div>
            </div>

            <EncounterList entry={entry}/>
        </Card>
    );
};
