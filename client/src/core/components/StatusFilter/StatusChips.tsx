import {ChipGroup, ToggleChip} from '@consus/react-ui';
import {Status, statusList} from '../../../groups/group.interface';
import {statusToDisplay} from '../../../home/pokemon.utils';
import {StatusDot} from './StatusDot';

export interface StatusChipsProps {
    /** El estado elegido, o vacío. Es un filtro excluyente. */
    selected?: string;
    onChange: (status: Status | undefined) => void;
    /** Cuántos hay de cada estado. Va dentro del chip. */
    counts?: Partial<Record<Status, number>>;
    label?: string;
}

/**
 * Filtro por estado de colección.
 *
 * ─── Por qué el color va en un punto y no en el chip ─────────────────────────
 * `StatusTagList`, que es lo que había, pintaba cada tag de su color con
 * ochenta líneas de CSS que redefinían `--tag-soft`/`--tag-solid`/`--tag-border`
 * por estado y volvían a hacerlo para `:hover`, `:focus` y `aria-pressed`. Cuatro
 * botones de cuatro colores distintos compitiendo entre sí, y encima el elegido
 * se marcaba con MÁS color — así que cuál estaba activo se perdía.
 *
 * Un `Dot` con el intent del estado dice de qué color es cada uno, y el chip usa
 * el realce normal de la librería para decir cuál está prendido. Son dos señales
 * separadas en vez de una sola sobrecargada, y el CSS propio desaparece.
 *
 * `StatusTagList` sigue existiendo: lo usan pantallas que todavía no se
 * rediseñaron. Cuando les toque, se pasan a esto y aquel se borra.
 */
export const StatusChips = ({selected, onChange, counts, label = 'Estado'}: StatusChipsProps) => (
    <ChipGroup label={label} scrollOnMobile={true}>
        {statusList.map((status) => {
            const isSelected = selected === status;
            return (
                <ToggleChip key={status}
                            label={statusToDisplay(status as Status)}
                            selected={isSelected}
                            count={counts?.[status as Status]}
                            leading={<StatusDot status={status}/>}
                            onClick={() => onChange(isSelected ? undefined : (status as Status))}/>
            );
        })}
    </ChipGroup>
);
