import {ChipGroup, Icon, LabeledControl, ToggleChip, fontAwesomeToIcon} from '@consus/react-ui';
import {faBox, faBug, faStar} from '@fortawesome/free-solid-svg-icons';
import {faVimeoV} from '@fortawesome/free-brands-svg-icons';
import {Status, Summary} from '../../groups/group.interface';
import {StatusChips} from '../../core/components/StatusFilter/StatusChips';
import {useQueryFilters} from '../../core/hooks/useQueryFilters';
import {useFiltersSelected} from '../../groups/group.hooks';

/**
 * Los filtros de tipo, con el mismo icono con el que están marcadas las figuras.
 *
 * Que el chip "Original" lleve la misma estrella que aparece en la esquina de la
 * miniatura es lo que conecta el filtro con lo que se ve en la grilla; sin eso
 * hay que acordarse de qué significa cada símbolo.
 */
const TYPE_FILTERS = [
    {key: 'original', label: 'Original', icon: faStar, count: 'isOriginal' as const},
    {key: 'vintage', label: 'Vintage', icon: faVimeoV, count: 'isVintage' as const},
    {key: 'bootleg', label: 'Bootleg', icon: faBug, count: 'isBootLeg' as const},
    {key: 'box', label: 'Con caja', icon: faBox, count: 'withBox' as const},
];

export interface FiltersPanelProps {
    /** Los totales, para poner el contador dentro de cada chip. */
    summary?: Summary;
}

/**
 * Los filtros de la pantalla de figuras.
 *
 * ─── Por qué chips y no checkboxes ───────────────────────────────────────────
 * Eran cuatro `Checkbox` sueltos en una grilla de dos columnas más una lista de
 * tags de estado, sin nada que dijera qué rotulaba cada bloque. Un checkbox es
 * un control de formulario —se marca y después se envía—; esto filtra en el
 * momento, que es lo que un chip comunica. Y con el contador adentro, el chip
 * responde de una la pregunta con la que se entra a la pantalla: cuántas me
 * faltan, cuántas tengo con caja.
 */
export const FiltersPanel = ({summary}: FiltersPanelProps) => {
    const {status, original, vintage, bootleg, box} = useFiltersSelected();
    const {setFilter, selectFilter} = useQueryFilters();

    const selectedTypes: Record<string, boolean> = {original, vintage, bootleg, box};

    return (
        <>
            <LabeledControl label={'Estado'}>
                <StatusChips selected={status as string}
                             counts={summary as Partial<Record<Status, number>>}
                             onChange={(next) => selectFilter('status', next ?? '')}/>
            </LabeledControl>

            <LabeledControl label={'Tipo'}>
                <ChipGroup label={'Tipo de figura'} scrollOnMobile={true}>
                    {TYPE_FILTERS.map((filter) => (
                        <ToggleChip key={filter.key}
                                    label={filter.label}
                                    selected={!!selectedTypes[filter.key]}
                                    count={summary?.[filter.count]}
                                    leading={<Icon icon={fontAwesomeToIcon(filter.icon)} width={12} height={12}/>}
                                    onClick={() => setFilter(filter.key, !selectedTypes[filter.key])}/>
                    ))}
                </ChipGroup>
            </LabeledControl>
        </>
    );
};
