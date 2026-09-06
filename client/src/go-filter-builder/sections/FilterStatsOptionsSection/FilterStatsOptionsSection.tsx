import {useState} from 'react';
import {Button, SegmentedControl, Switch} from '@consus/react-ui';
import {useTranslation} from 'react-i18next';
import {Filter} from '../../goFilter.interface';
import {FilterCard, SliderField} from '../../components/filter.layout';
import styles from './FilterStatsOptionsSection.module.css';

export interface FilterStatValue {
    value: number | string;
    negated: boolean;
}

export interface FilterStatsOptionsSectionProps {
    title: string;
    filter: Filter;
    hidden?: boolean;
    onChange: (selected: {options: Filter[], values: Record<string, FilterStatValue>, connector: string}) => void;
}

const EMPTY_VALUE: FilterStatValue = {value: 0, negated: false};

/**
 * Ataque, defensa y PS, cada uno con su rango.
 *
 * Los tres viven en UNA tarjeta y no en tres: son la misma pregunta ("¿qué IV
 * busco?") y casi siempre se eligen juntos. Antes eran tres tarjetas de 120px
 * en un carrusel horizontal, cada una con su deslizador apretado adentro.
 *
 * El `Y`/`O` del encabezado los junta ENTRE SÍ ("ataque 4 y defensa 4"), igual
 * que en el filtro de tipos.
 */
export const FilterStatsOptionsSection = ({
                                              title,
                                              filter,
                                              hidden,
                                              onChange,
                                          }: FilterStatsOptionsSectionProps) => {
    const {t} = useTranslation();
    const [selected, setSelected] = useState({
        options: [] as Filter[],
        connector: '&',
        values: (filter.options ?? []).reduce((acc: Record<string, FilterStatValue>, option: any) => {
            acc[option.id] = {...EMPTY_VALUE};
            return acc;
        }, {}),
    });

    const update = (next: typeof selected) => {
        setSelected(next);
        onChange(next);
    };

    const isOn = (option: any) => selected.options.some((current: any) => current.id === option.id);

    const toggle = (option: any, checked: boolean) => update({
        ...selected,
        options: checked
            ? [...selected.options, option]
            : selected.options.filter((current: any) => current.id !== option.id),
    });

    const patchValue = (option: any, patch: Partial<FilterStatValue>, turnOn = false) => update({
        ...selected,
        options: turnOn && !isOn(option) ? [...selected.options, option] : selected.options,
        values: {...selected.values, [option.id]: {...selected.values[option.id], ...patch}},
    });

    return (
        <FilterCard title={title}
                    count={selected.options.length}
                    hidden={hidden}
                    aside={selected.options.length > 1 && (
                        <SegmentedControl label={`Cómo se combinan las estadísticas`}
                                          size={'sm'}
                                          value={selected.connector}
                                          onChange={(connector) => update({...selected, connector})}
                                          options={[
                                              {value: '&', label: t('go.filter.connectors.and')},
                                              {value: ',', label: t('go.filter.connectors.or')},
                                          ]}/>
                    )}>
            {(filter.options ?? []).map((option: any) => (
                <div className={styles.statRow} key={option.id}>
                    <Switch checked={isOn(option)}
                            onChange={(checked) => toggle(option, checked)}>
                        {option.name}
                    </Switch>
                    <SliderField min={option.range.start}
                                 max={option.range.end}
                                 step={option.range.step}
                                 dots={option.range.dots}
                                 marks={option.range.marks}
                                 defaultValue={option.range.defaultValue}
                                 onChange={(value) => patchValue(option, {value}, true)}/>
                    <Button iconOnly={true}
                            size={'sm'}
                            variant={'outline'}
                            intent={selected.values[option.id]?.negated ? 'danger' : 'neutral'}
                            pressed={selected.values[option.id]?.negated}
                            disabled={!isOn(option)}
                            onClick={() => patchValue(option, {negated: !selected.values[option.id]?.negated})}
                            aria-label={`Excluir ${option.name}`}
                            title={`Excluir ${option.name}`}>
                        !
                    </Button>
                </div>
            ))}
        </FilterCard>
    );
};
