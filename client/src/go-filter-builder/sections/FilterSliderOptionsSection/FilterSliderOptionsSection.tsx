import {useState} from 'react';
import {Button, Switch} from '@consus/react-ui';
import {Filter, FilterShortcut} from '../../goFilter.interface';
import {FilterCard, FilterOption, FilterOptions, SliderField} from '../../components/filter.layout';
import {FilterSliderUtils} from '../../components/FilterSlider/filterSlider.utils';

export interface FilterSliderOptionsSectionProps {
    title: string;
    filter: Filter;
    hidden?: boolean;
    shortcuts?: FilterShortcut[];
    /** De dónde sale la imagen de cada atajo. Sin esto el atajo va sin icono. */
    shortcutImageFor?: (shortcut: FilterShortcut) => string;
    onChange: (selected: {options: any[], value: string, connector: string, negated: boolean}) => void;
}

const rangeValue = (filter: Filter, range: [number, number]) =>
    `${filter.key}${FilterSliderUtils.rangeToValue(range)}`;

/**
 * Un filtro de rango: PC, año, antigüedad, nivel de mega o de compañero.
 *
 * ─── Mover el deslizador ahora prende el filtro ──────────────────────────────
 * Antes había que clickear la tarjeta para "activarla" y ADEMÁS mover el
 * deslizador: mover el deslizador solo no cambiaba el filtro generado, porque
 * `buildSliderStatement` sólo emite algo si hay opciones elegidas. Un control
 * que se puede arrastrar sin que pase nada es un control roto, así que ahora
 * arrastrar lo prende — y el interruptor del encabezado queda para apagarlo.
 *
 * ─── Los atajos ──────────────────────────────────────────────────────────────
 * "Liga Grande", "Se puede transferir": son rangos con nombre. Elegir uno pisa
 * el rango; mover el deslizador suelta el atajo, porque ya no es ese rango.
 */
export const FilterSliderOptionsSection = ({
                                               title,
                                               filter,
                                               hidden,
                                               shortcuts = [],
                                               shortcutImageFor,
                                               onChange,
                                           }: FilterSliderOptionsSectionProps) => {
    const [selected, setSelected] = useState({
        options: [] as any[],
        value: rangeValue(filter, filter.range?.defaultValue as [number, number]),
        connector: ',',
        negated: false,
    });
    const [shortcut, setShortcut] = useState<FilterShortcut | undefined>(undefined);

    const active = selected.options.length > 0;

    const update = (next: typeof selected, nextShortcut?: FilterShortcut) => {
        setSelected(next);
        setShortcut(nextShortcut);
        onChange(next);
    };

    const handleSliderChange = (value: string) => {
        update({...selected, options: [filter], value: `${filter.key}${value}`});
    };

    const handleShortcutClick = (option: FilterShortcut) => {
        if (shortcut?.key === option.key) {
            update({...selected, options: [], value: ''});
            return;
        }
        update({...selected, options: [option], value: `${filter.key}${option.value}`}, option);
    };

    const toggle = (checked: boolean) => {
        update(checked
            ? {...selected, options: [filter]}
            : {...selected, options: [], negated: false});
    };

    return (
        <FilterCard title={title}
                    hidden={hidden}
                    aside={
                        <>
                            {/* Siempre presente, deshabilitado mientras el filtro
                                está apagado: montarlo recién al prenderlo corría
                                el interruptor hacia la izquierda justo después de
                                tocarlo. Acá el lugar es gratis — es una fila de
                                encabezado, no una grilla apretada de chips. */}
                            <Button iconOnly={true}
                                    size={'sm'}
                                    variant={'outline'}
                                    intent={selected.negated ? 'danger' : 'neutral'}
                                    pressed={selected.negated}
                                    disabled={!active}
                                    onClick={() => update({...selected, negated: !selected.negated})}
                                    aria-label={selected.negated ? `Dejar de excluir ${title}` : `Excluir ${title}`}
                                    title={selected.negated ? `Dejar de excluir ${title}` : `Excluir ${title}`}>
                                !
                            </Button>
                            <Switch checked={active}
                                    onChange={toggle}
                                    aria-label={`Usar el filtro ${title}`}/>
                        </>
                    }>
            {shortcuts.length > 0 && (
                <FilterOptions label={`Atajos de ${title}`}>
                    {shortcuts.map((option) => (
                        <FilterOption key={option.key}
                                      label={option.label}
                                      image={shortcutImageFor?.(option)}
                                      selected={shortcut?.key === option.key}
                                      onToggle={() => handleShortcutClick(option)}/>
                    ))}
                </FilterOptions>
            )}
            <SliderField min={filter.range!.start}
                         max={filter.range!.end}
                         step={filter.range!.step}
                         dots={filter.range!.dots}
                         marks={filter.range!.marks}
                         defaultValue={filter.range!.defaultValue}
                         onChange={handleSliderChange}/>
        </FilterCard>
    );
};
