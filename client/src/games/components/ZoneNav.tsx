import {Overline, Text} from '@consus/react-ui';
import {ZoneProgress} from '../game.filters';
import styles from './ZoneNav.module.css';

interface Props {
    zones: ZoneProgress[];
    selected: string;
    /** Sin sesión no hay progreso: la lista queda como navegación por zona. */
    showProgress?: boolean;
    onSelect: (zone: string) => void;
}

/**
 * Las zonas del juego, con cuánto llevás conseguido en cada una.
 *
 * Una sola lista con dos formas: columna a la izquierda en escritorio, tira
 * horizontal scrolleable en mobile. Se resuelve con CSS y no duplicando el
 * markup, así el estado no se bifurca.
 *
 * ─── Qué cambió ──────────────────────────────────────────────────────────────
 * · Los colores salen de los tokens en vez de la paleta fija en hex, así que la
 *   tira ya no queda blanca sobre negro en tema oscuro.
 * · Los botones dicen cuál está activo con `aria-pressed`. Lo marcaba sólo el
 *   color del borde, que no es una señal que un lector pueda leer.
 * · La barra de progreso lleva su valor en el `title`: un rectángulo naranja no
 *   comunica "7 de 20" por sí solo.
 */
export const ZoneNav = ({zones, selected, showProgress = true, onSelect}: Props) => (
    <nav className={styles.nav} aria-label={'Zonas del juego'}>
        <Overline className={styles.title}>{showProgress ? 'Progreso por zona' : 'Zonas'}</Overline>

        {zones.map((zone) => (
            <button key={zone.name}
                    type={'button'}
                    className={styles.zone}
                    data-active={zone.name === selected || undefined}
                    aria-pressed={zone.name === selected}
                    onClick={() => onSelect(zone.name)}>
                <span className={styles.head}>
                    <Text size={'sm'} weight={'semiBold'} className={styles.name}>{zone.name}</Text>
                    <Text size={'xs'} className={styles.count}>
                        {showProgress ? `${zone.caught}/${zone.total}` : zone.total}
                    </Text>
                </span>

                {showProgress && (
                    <span className={styles.track} title={`${zone.percent}% conseguido`}>
                        <span className={styles.bar} style={{width: `${zone.percent}%`}}/>
                    </span>
                )}
            </button>
        ))}
    </nav>
);
