import {Dot, DotProps} from '@consus/react-ui';
import {statusIntent} from '../../../home/pokemon.utils';
import {cx} from '../../../shared/styles/cx';
import statusStyles from '../../../shared/styles/status.module.css';

export interface StatusDotProps extends Omit<DotProps, 'intent'> {
    status?: string;
}

/**
 * El punto de color que nombra un estado de colección.
 *
 * ─── Por qué no alcanza con `<Dot intent={statusIntent(status)}/>` ───────────
 * Los otros tres estados caen en un intent de la librería (`success`, `warning`,
 * `danger`) y salen del color correcto solos. "Perfecto" no: la librería no
 * tiene un intent dorado, así que viaja con `brand` —el naranja de la app— y
 * quedaba de otro color que la tarjeta que rotula.
 *
 * Acá sigue pidiendo `brand` (es el intent más cercano y es lo que anuncia el
 * lector si algún día se usa `label`) pero se repinta con el mismo token que el
 * resto de la app usa para el oro. El CSS propio le gana al de la librería sin
 * `!important` porque no está en ninguna `@layer` y las de ella sí.
 */
export const StatusDot = ({status, className, ...props}: StatusDotProps) => (
    <Dot intent={statusIntent(status)}
         data-status={status}
         className={cx(statusStyles.status, statusStyles.dot, className)}
         {...props}/>
);
