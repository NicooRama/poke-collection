import {ReactNode} from 'react';
import {Badge, Card, Heading, Text} from '@consus/react-ui';
import {faArrowRight, faCheck, faXmark} from '@fortawesome/free-solid-svg-icons';
import {faYoutube} from '@fortawesome/free-brands-svg-icons';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {GameAvailability, GameComparisonEntry, PlayableGame} from '../game.interface';
import {encounterMethodLabel} from '../game.messages';
import {exclusiveTo, isAvailable} from '../game.compare';
import {dexNumber} from './GameDexCard';
import styles from './GameCompareCard.module.css';

interface Props {
    entry: GameComparisonEntry;
    versions: PlayableGame[];
}

const statusIcon = (source: GameAvailability['source']) => {
    if (source === 'wild') return faCheck;
    if (source === 'evolution') return faArrowRight;
    return faXmark;
};

const statusText = (availability: GameAvailability): ReactNode => {
    if (availability.source === 'wild') return availability.location ?? 'Aparece salvaje';
    if (availability.source === 'evolution') {
        /* Los nombres vienen en minúscula de PokeAPI, igual que en el pokédex. */
        return <>Evoluciona de <span className={styles.species}>{availability.evolvesFrom}</span></>;
    }
    return 'No está';
};

/** Resumen de una línea: de quién es exclusivo, o en cuántos juegos está. */
const headline = (entry: GameComparisonEntry, versions: PlayableGame[]): string => {
    const exclusive = exclusiveTo(entry);
    if (exclusive) return `Sólo en ${versions.find((game) => game.key === exclusive)!.name}`;

    const available = entry.availability.filter(isAvailable).length;
    /* Ni salvaje ni por evolución en ninguno: en el juego real es de intercambio
       o de evento, como Mew. */
    if (available === 0) return 'En ninguno';
    if (available === versions.length) return versions.length > 2 ? 'En todos' : 'En los dos';
    return `En ${available} de ${versions.length}`;
};

const youtubeSearchUrl = (pokemonName: string, gameName: string) =>
    `https://www.youtube.com/results?search_query=${encodeURIComponent(
        `How to get ${pokemonName} in Pokemon ${gameName}`)}`;

/**
 * Un pokémon con una fila por juego comparado.
 *
 * Reusa el lenguaje de `GameDexCard` —misma cabecera con sprite, nombre y
 * número— pero el cuerpo, en vez del detalle de encuentros, es la grilla
 * juego → cómo se consigue.
 *
 * ─── Qué cambió ──────────────────────────────────────────────────────────────
 * · Los tres estados (salvaje, evolución, no está) se distinguían sólo por el
 *   COLOR del texto y por un icono dibujado a mano en SVG. El color no alcanza
 *   (WCAG 1.4.1) y encima venía de la paleta fija, así que en tema oscuro los
 *   tres terminaban pareciéndose. Ahora cada fila lleva su icono de FontAwesome
 *   con un `title` que nombra el estado, y el color sale de tokens.
 * · El titular pasó de un `span` con tres pares de hex a un `Badge` con
 *   intención semántica.
 * · El nombre es un `<h3>`; era un `span` grande en bold.
 */
export const GameCompareCard = ({entry, versions}: Props) => {
    const missingSomewhere = entry.availability.some((availability) => !isAvailable(availability));
    const exclusive = exclusiveTo(entry);

    /* El link de YouTube apunta al primer juego donde se consigue: es el que
       tiene sentido buscar. Si no está en ninguno, al primero comparado. */
    const searchGame = versions[entry.availability.findIndex(isAvailable)] ?? versions[0];

    return (
        <Card as={'article'}
              padding={'none'}
              data-missing={missingSomewhere || undefined}
              className={styles.card}>
            <div className={styles.head}>
                <img className={styles.sprite} src={entry.image.normal} alt={''} loading={'lazy'}/>

                <div className={styles.info}>
                    <div className={styles.nameRow}>
                        <Heading level={3} size={'sm'} className={styles.name}>{entry.pokemonName}</Heading>
                        <Text size={'xs'} color={'fade'} className={styles.number}>{dexNumber(entry.pokemonId)}</Text>

                        {!!searchGame && (
                            <a className={styles.youtube}
                               href={youtubeSearchUrl(entry.pokemonName, searchGame.name)}
                               target={'_blank'}
                               rel={'noreferrer'}
                               title={`Cómo conseguir ${entry.pokemonName} en ${searchGame.name} en YouTube (se abre en otra pestaña)`}>
                                <FontAwesomeIcon icon={faYoutube}/>
                            </a>
                        )}
                    </div>

                    <div>
                        <Badge intent={exclusive ? 'warning' : missingSomewhere ? 'neutral' : 'success'}
                               variant={'soft'}
                               size={'sm'}>
                            {headline(entry, versions)}
                        </Badge>
                    </div>
                </div>
            </div>

            <div className={styles.rows}>
                {entry.availability.map((availability, index) => (
                    <div className={styles.row} key={availability.version}>
                        <Text size={'xs'} weight={'semiBold'} className={styles.gameName}>
                            {versions[index].name}
                        </Text>

                        <span className={styles.status} data-source={availability.source}>
                            <FontAwesomeIcon icon={statusIcon(availability.source)}
                                             title={availability.source === 'wild'
                                                 ? 'Aparece salvaje'
                                                 : availability.source === 'evolution'
                                                     ? 'Se consigue evolucionando'
                                                     : 'No está en este juego'}/>
                            <span className={styles.statusText}>{statusText(availability)}</span>
                            {!!availability.method && (
                                <Text size={'xxs'} color={'fade'} className={styles.method}>
                                    {encounterMethodLabel(availability.method)}
                                </Text>
                            )}
                        </span>
                    </div>
                ))}
            </div>
        </Card>
    );
};
