import {MouseEvent, SyntheticEvent} from 'react';
import {GoSlotStatus} from '../goCollection.interface';
import {backgroundStyle, GoSlotDef, STATUS_LABEL} from '../goCollection.slots';
import styles from './GoSlotTile.module.css';

const TONE_BADGE: Record<string, string> = {hundo: '100%', xxl: 'XXL', xxs: 'XXS', lucky: 'Lucky', gmax: 'G-Max', dynamax: 'Dmax'};

interface GoSlotTileProps {
    slot: GoSlotDef;
    status?: GoSlotStatus;
    /** El texto de abajo. Por defecto, el de la casilla. */
    label?: string;
    sublabel?: string;
    /** Número de pokédex, arriba a la izquierda (en la grilla; en el detalle ya está en el título). */
    dexNr?: number;
    /** Pasa la casilla al estado siguiente: click derecho, o click izquierdo si no hay `onOpen`. */
    onToggle: () => void;
    /** Abre el detalle del pokémon con el click izquierdo (en la grilla). */
    onOpen?: () => void;
    size?: 'sm' | 'md';
    /** Mouse encima (true) o fuera (false), para la vista previa del detalle. */
    onHover?: (hovering: boolean) => void;
}

/** Algunos sprites (sobre todo shinies de disfraces) no existen en pokemon-go-api. */
const hideBroken = (event: SyntheticEvent<HTMLImageElement>) => {
    event.currentTarget.style.visibility = 'hidden';
};

/**
 * Una casilla: el sprite con el estado de color. Gris = me falta, verde = la
 * tengo, amarillo = en camino. En la grilla el click izquierdo abre el
 * detalle y el derecho cambia el estado; en el detalle, cualquiera lo cambia.
 */
export const GoSlotTile = ({slot, status, label, sublabel, dexNr, onToggle, onOpen, size = 'md', onHover}: GoSlotTileProps) => {
    const state = status || 'pending';
    const handleContextMenu = (event: MouseEvent) => {
        event.preventDefault();
        onToggle();
    };
    return (
        <div className={styles.wrapper}
             onMouseEnter={onHover && (() => onHover(true))}
             onMouseLeave={onHover && (() => onHover(false))}>
            <button type={'button'}
                    className={styles.tile}
                    data-status={state}
                    data-size={size}
                    onClick={onOpen || onToggle}
                    onContextMenu={handleContextMenu}
                    title={`${slot.label}: ${STATUS_LABEL[state]}. ${onOpen ? 'Click para ver el detalle, click derecho para cambiar el estado.' : 'Click para cambiar el estado.'}`}
                    aria-label={`${label || slot.label}: ${STATUS_LABEL[state]}`}>
                <span className={styles.art}
                      data-tone={slot.tone}
                      style={slot.background ? backgroundStyle(slot.background) : undefined}
                      data-has-background={!!slot.background}>
                    {slot.image && <img src={slot.image} alt={''} loading={'lazy'} className={styles.sprite} onError={hideBroken}/>}
                    {dexNr !== undefined && <span className={styles.number}>#{String(dexNr).padStart(4, '0')}</span>}
                    {slot.shiny && <span className={styles.shiny} aria-hidden>✦</span>}
                    {slot.tone && TONE_BADGE[slot.tone] && <span className={styles.badge}>{TONE_BADGE[slot.tone]}</span>}
                </span>
                <span className={styles.label}>{label || slot.label}</span>
                {sublabel && <span className={styles.sublabel}>{sublabel}</span>}
                <span className={styles.status}>{STATUS_LABEL[state]}</span>
            </button>
        </div>
    );
};
