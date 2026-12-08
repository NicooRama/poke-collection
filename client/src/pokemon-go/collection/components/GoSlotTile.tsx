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
    onClick: () => void;
    onInfo?: () => void;
    size?: 'sm' | 'md';
}

/**
 * Una casilla: el sprite con el estado de color. Gris = me falta, verde = la
 * tengo, amarillo = en camino. Un toque pasa al estado siguiente.
 */
/** Algunos sprites (sobre todo shinies de disfraces) no existen en pokemon-go-api. */
const hideBroken = (event: SyntheticEvent<HTMLImageElement>) => {
    event.currentTarget.style.visibility = 'hidden';
};

export const GoSlotTile = ({slot, status, label, sublabel, onClick, onInfo, size = 'md'}: GoSlotTileProps) => {
    const state = status || 'pending';
    const handleInfo = (event: MouseEvent) => {
        event.stopPropagation();
        onInfo?.();
    };
    return (
        <div className={styles.wrapper}>
            <button type={'button'}
                    className={styles.tile}
                    data-status={state}
                    data-size={size}
                    onClick={onClick}
                    title={`${slot.label}: ${STATUS_LABEL[state]}. Tocá para cambiar.`}
                    aria-label={`${label || slot.label}: ${STATUS_LABEL[state]}`}>
                <span className={styles.art}
                      data-tone={slot.tone}
                      style={slot.background ? backgroundStyle(slot.background) : undefined}
                      data-has-background={!!slot.background}>
                    {slot.image && <img src={slot.image} alt={''} loading={'lazy'} className={styles.sprite} onError={hideBroken}/>}
                    {slot.shiny && <span className={styles.shiny} aria-hidden>✦</span>}
                    {slot.tone && TONE_BADGE[slot.tone] && <span className={styles.badge}>{TONE_BADGE[slot.tone]}</span>}
                </span>
                <span className={styles.label}>{label || slot.label}</span>
                {sublabel && <span className={styles.sublabel}>{sublabel}</span>}
                <span className={styles.status}>{STATUS_LABEL[state]}</span>
            </button>
            {onInfo && (
                <button type={'button'} className={styles.info} onClick={handleInfo} aria-label={'Ver todas las variantes'}>
                    ⋯
                </button>
            )}
        </div>
    );
};
