import {useState} from 'react';
import {SegmentedControl} from '@consus/react-ui';
import {useTranslation} from 'react-i18next';
import {Filter, FilterOption as FilterOptionType} from '../../goFilter.interface';
import {FilterCard, FilterOption, FilterOptions} from '../../components/filter.layout';

export interface FilterOptionsSectionProps {
    title: string;
    filter: Filter;
    hidden?: boolean;
    showConnectorButton?: boolean;
    /** De dónde sale la imagen de cada opción. Sin esto el chip va sin icono. */
    imageFor?: (option: any) => string;
    onChange: (selected: {options: string[], connector: string}) => void;
}

/**
 * Un filtro de varias opciones excluyentes entre sí sólo por elección: tipo, IV.
 *
 * ─── El conector es LOCAL ────────────────────────────────────────────────────
 * El `Y`/`O` del encabezado junta las opciones DE ESTE filtro entre sí ("agua o
 * fuego"), no este filtro con los demás. Ese otro conector vive en la barra de
 * resultado, junto al filtro que arma. Mezclarlos era la razón por la que había
 * diecisiete botones `Y`/`O` sueltos repartidos por la página.
 *
 * Aparece recién con dos opciones elegidas: con una sola no hay nada que juntar.
 *
 * ─── Cómo se guarda la negación ──────────────────────────────────────────────
 * En el propio valor, con un `!` adelante (`!agua`), porque es así como lo
 * espera la barra de búsqueda del juego y como lo concatena `buildOptionsStatement`.
 */
export const FilterOptionsSection = ({
                                         title,
                                         filter,
                                         hidden,
                                         imageFor,
                                         showConnectorButton = true,
                                         onChange,
                                     }: FilterOptionsSectionProps) => {
    const {t} = useTranslation();
    const [options, setOptions] = useState<string[]>([]);
    const [connector, setConnector] = useState(',');

    const update = (nextOptions: string[], nextConnector = connector) => {
        setOptions(nextOptions);
        setConnector(nextConnector);
        onChange({options: nextOptions, connector: nextConnector});
    };

    /** El valor elegido, con o sin `!`, o `undefined` si la opción está apagada. */
    const valueOf = (option: any) =>
        options.find((current) => current === option.value || current === `!${option.value}`);

    const toggle = (option: any) => {
        const current = valueOf(option);
        update(current
            ? options.filter((value) => value !== current)
            : [...options, option.value]);
    };

    const negate = (option: any) => {
        const current = valueOf(option);
        if (!current) return;
        update(options.map((value) => value === current
            ? (value === option.value ? `!${option.value}` : option.value)
            : value));
    };

    return (
        <FilterCard title={title}
                    count={options.length}
                    hidden={hidden}
                    aside={showConnectorButton && options.length > 1 && (
                        <SegmentedControl label={`Cómo se combinan las opciones de ${title}`}
                                          size={'sm'}
                                          value={connector}
                                          onChange={(next) => update(options, next)}
                                          options={[
                                              {value: '&', label: t('go.filter.connectors.and')},
                                              {value: ',', label: t('go.filter.connectors.or')},
                                          ]}/>
                    )}>
            <FilterOptions label={title}>
                {(filter.options ?? []).map((option: FilterOptionType) => {
                    const current = valueOf(option);
                    return (
                        <FilterOption key={(option as any).id}
                                      label={(option as any).label ?? (option as any).name}
                                      image={imageFor?.(option)}
                                      selected={!!current}
                                      negated={current?.startsWith('!')}
                                      onToggle={() => toggle(option)}
                                      onNegate={() => negate(option)}/>
                    );
                })}
            </FilterOptions>
        </FilterCard>
    );
};
