import {ComponentPropsWithoutRef, CSSProperties, ReactElement, ReactNode, useEffect, useState} from 'react';
import {Checkbox, ComparatorFn, ConsusRender} from '@consus/react-ui';
import {cx} from '../../../../shared/styles/cx';
import styles from './legacy.module.css';

export interface OptionsSliderRender<T> {
    option: T;
    active: boolean;
    onClick: () => void;
}

export interface CheckOptionsSliderProps<T = unknown>
    extends Omit<ComponentPropsWithoutRef<'div'>, 'onChange'> {
    options: T[];
    selecteds?: T[];
    comparator?: ComparatorFn<T>;
    onChange: (options: T[]) => void;
    withScroll?: boolean;
    /** Dirección del flex. Sale inline porque el original lo resolvía así. */
    direction?: CSSProperties['flexDirection'];
    wrap?: CSSProperties['flexWrap'];
    render: (props: OptionsSliderRender<T>) => ReactElement;
}

/**
 * Lista de opciones con selección múltiple, delegando el render a quien la usa.
 *
 * El estado vive adentro y se avisa por `onChange`, igual que el original: los
 * consumidores (las secciones del armador de filtros) dependen de eso.
 */
export function CheckOptionsSlider<T = unknown>({
    options,
    comparator,
    selecteds = [],
    onChange,
    withScroll,
    direction = 'row',
    wrap = 'nowrap',
    render,
    className,
    style,
    ...props
}: CheckOptionsSliderProps<T>) {
    const [innerSelecteds, setInnerSelecteds] = useState<T[]>(selecteds);

    const compare: ComparatorFn<T> = comparator ?? ((option: T) => (selected: T) => selected === option);

    useEffect(() => {
        setInnerSelecteds(selecteds);
    }, [JSON.stringify(selecteds)]);

    const handleChange = (index: number) => {
        const option = options[index];
        const updated = innerSelecteds.includes(option)
            ? innerSelecteds.filter((current) => current !== option)
            : [...innerSelecteds, option];

        setInnerSelecteds(updated);
        onChange(updated);
    };

    return (
        <div className={cx(styles.slider, className)}
             style={{flexDirection: direction, flexWrap: wrap, gap: 'var(--consus-space-3)', ...style}}
             {...props}>
            {options.map((option, index) =>
                render({option, active: innerSelecteds.some(compare(option)), onClick: () => handleChange(index)}),
            )}
        </div>
    );
}

export interface RadioOptionsSliderProps<T = unknown>
    extends Omit<ComponentPropsWithoutRef<'div'>, 'onChange'> {
    options: T[];
    selected?: T;
    comparator?: ComparatorFn<T>;
    onChange: (option: T | undefined) => void;
    withScroll?: boolean;
    render: (props: OptionsSliderRender<T>) => ReactElement;
}

/** Igual que el anterior pero de selección única: reelegir lo activo lo limpia. */
export function RadioOptionsSlider<T = unknown>({
    options,
    comparator,
    selected,
    onChange,
    withScroll,
    render,
    className,
    style,
    ...props
}: RadioOptionsSliderProps<T>) {
    const [innerSelected, setInnerSelected] = useState<T | undefined>(selected);

    const compare: ComparatorFn<T> = comparator ?? ((option: T) => (current: T) => current === option);

    useEffect(() => {
        setInnerSelected(selected);
    }, [selected]);

    const handleChange = (index: number) => {
        const option = options[index];
        const updated = option === innerSelected ? undefined : option;
        setInnerSelected(updated);
        onChange(updated);
    };

    return (
        <div className={cx(styles.slider, className)}
             style={{gap: 'var(--consus-space-3)', ...style}}
             {...props}>
            {options.map((option, index) =>
                render({
                    option,
                    active: compare(option)(innerSelected as T),
                    onClick: () => handleChange(index),
                }),
            )}
        </div>
    );
}

export interface CheckOptionsSelectorProps<T>
    extends Omit<ComponentPropsWithoutRef<'div'>, 'onChange'> {
    options: T[];
    selecteds?: T[];
    render?: ConsusRender<T>;
    comparator?: ComparatorFn<T>;
    onChange: (selecteds: T[]) => void;
    withScroll?: boolean;
}

/** Selección múltiple dibujada como una fila de checkboxes con su etiqueta. */
export function CheckOptionsSelector<T>({
    options,
    selecteds = [],
    comparator,
    render,
    onChange,
    withScroll,
    children,
    className,
    style,
    ...props
}: CheckOptionsSelectorProps<T>) {
    const [innerSelecteds, setInnerSelecteds] = useState<T[]>(selecteds);

    const compare: ComparatorFn<T> = comparator ?? ((option: T) => (current: T) => current === option);

    useEffect(() => {
        setInnerSelecteds(selecteds);
    }, [JSON.stringify(selecteds)]);

    const show: (item: T) => ReactNode =
        typeof render === 'function'
            ? render
            : typeof render === 'string'
                ? (item: T) => (item as Record<string, ReactNode>)[render]
                : (item: T) => item as ReactNode;

    const handleChange = (index: number) => {
        const option = options[index];
        const updated = innerSelecteds.includes(option)
            ? innerSelecteds.filter((current) => current !== option)
            : [...innerSelecteds, option];

        setInnerSelecteds(updated);
        onChange(updated);
    };

    return (
        <div className={cx(styles.slider, className)}
             style={{flexWrap: 'wrap', gap: 'var(--consus-space-3)', ...style}}
             {...props}>
            {options.map((option, index) => (
                <Checkbox key={index}
                          checked={innerSelecteds.some(compare(option))}
                          handleLabelClick={true}
                          onChange={() => handleChange(index)}>
                    {show(option)}
                </Checkbox>
            ))}
            {children}
        </div>
    );
}
