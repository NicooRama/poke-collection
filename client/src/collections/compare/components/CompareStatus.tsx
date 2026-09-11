import {Badge, Text} from '@consus/react-ui';
import {statusToDisplay} from '../../../home/pokemon.utils';
import {StatusDot} from '../../../core/components/StatusFilter/StatusDot';
import {variantIconMap} from '../../collection.utils';
import {CellState} from '../collectionCompare.utils';
import styles from './CompareStatus.module.css';

interface Props {
    state: CellState;
    /** Las variantes de la colección, debajo del estado base. */
    showVariants?: boolean;
}

/**
 * El estado de un pokémon en una colección: lo que va adentro de una celda de la
 * tabla o de un bloque de la tarjeta.
 *
 * Vive aparte porque las dos vistas —tabla en escritorio, tarjetas en mobile—
 * muestran exactamente lo mismo y sólo cambia el envoltorio. Duplicarlo era
 * garantizar que en algún momento una de las dos se quedara atrás.
 */
export const CompareStatus = ({state, showVariants = true}: Props) => {
    /*
     * "No existe" y no un guión: el guión se lee como "acá no hay nada" y era
     * indistinguible de un dato que falta. Que la colección no lo incluya es una
     * respuesta, no un hueco — y es la que evita confundirlo con un faltante.
     */
    if (state.kind === 'outside') {
        return (
            <Text size={'xs'} color={'fade'} className={styles.absent}
                  title={'Esta colección no incluye este pokémon: no se puede conseguir'}>
                No existe
            </Text>
        );
    }

    if (state.kind === 'unknown') {
        return (
            <Text size={'xs'} color={'fade'} className={styles.absent}
                  title={'Todavía no sabemos qué pokémon incluye esta colección'}>
                Sin datos
            </Text>
        );
    }

    return (
        <div className={styles.cell}>
            <span className={styles.status}>
                {/* El punto lleva el color del estado y el texto lo nombra: el
                    color solo no distingue nada para quien no lo ve (WCAG 1.4.1). */}
                <StatusDot status={state.status}/>
                <Text size={'xs'}>{statusToDisplay(state.status)}</Text>
                {state.quantity > 1 && <Badge intent={'neutral'} variant={'soft'} size={'sm'}>×{state.quantity}</Badge>}
            </span>

            {showVariants && state.variants.length > 0 && (
                <ul className={styles.variants}>
                    {state.variants.map(({variant, status}) => (
                        <li className={styles.variant} key={variant.type}>
                            {/* El icono dice QUÉ variante y el punto en qué estado
                                está: dos señales distintas, ninguna de ellas sólo
                                color. El nombre va al lado para que se pueda leer
                                sin conocer los iconos de memoria. */}
                            <img className={styles.variantIcon}
                                 src={variantIconMap[variant.type as keyof typeof variantIconMap]}
                                 alt={''}/>
                            <Text size={'xxs'} color={'muted'} className={styles.variantName}>{variant.name}</Text>
                            <StatusDot status={status}/>
                            <Text size={'xxs'} color={'muted'}>{statusToDisplay(status)}</Text>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};
