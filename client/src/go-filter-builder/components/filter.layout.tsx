import {ComponentPropsWithoutRef, ReactNode} from 'react';
import {Badge, Card, ChipGroup, Overline, Text, ToggleChip} from '@consus/react-ui';
import {cx} from '../../shared/styles/cx';
import {FilterSlider} from './FilterSlider/FilterSlider';
import styles from './filter.module.css';

/*
 * Las piezas con las que se arma el armador de filtros.
 *
 * Antes cada filtro traía su propio recuadro (`FilterVariantContainer`), su
 * propia tarjeta con hover a mano (`FilterCard`) y un carrusel de opciones
 * (`CheckOptionsSlider`, borrado en la v5.0.8 de la librería). Ahora la
 * superficie es `Card`, la opción es `ToggleChip` y el grupo es `ChipGroup`:
 * lo único propio del dominio es la imagen dentro del chip y el botón de
 * excluir, que la librería no tiene porque no es un concepto suyo.
 */

export interface FilterCardProps extends Omit<ComponentPropsWithoutRef<'section'>, 'title'> {
    title: ReactNode;
    /** Cuántas opciones hay elegidas. Se muestra sólo si hay alguna. */
    count?: number;
    /** Controles del encabezado: el conector interno, el excluir del filtro. */
    aside?: ReactNode;
    /** Oculta la tarjeta sin desmontarla. Ver `.hidden` en el CSS. */
    hidden?: boolean;
    children?: ReactNode;
}

/** La superficie de UN filtro con controles propios: tipo, IV, PC, año… */
export const FilterCard = ({title, count, aside, hidden, className, children, ...props}: FilterCardProps) => (
    <Card as={'section'}
          hidden={hidden}
          className={cx(styles.filterCard, hidden && styles.hidden, className)}
          {...props}>
        <header className={styles.filterCardHeader}>
            <div className={styles.filterCardTitle}>
                <Overline tag={'h3'}>{title}</Overline>
                {/* El contador va en el título y no en un resumen aparte: la
                    pregunta al recorrer la pantalla es "¿este ya lo toqué?". */}
                {!!count && <Badge intent={'brand'} size={'xs'} shape={'rounded'} bordered={true}>{count}</Badge>}
            </div>
            {!!aside && <div className={styles.filterCardAside}>{aside}</div>}
        </header>
        {children}
    </Card>
);

export interface FilterOptionProps {
    label: string;
    /** Imagen del tipo, la rareza o la variante. Decorativa: la etiqueta ya nombra. */
    image?: string;
    /** La imagen viene en blanco y hay que oscurecerla para que se vea. */
    blankImage?: boolean;
    selected: boolean;
    negated?: boolean;
    /** Oculta la opción sin desmontarla. Ver `.hidden` en el CSS. */
    hidden?: boolean;
    onToggle: () => void;
    /** Sin esto la opción no se puede excluir y el chip sólo prende y apaga. */
    onNegate?: () => void;
}

/**
 * Una opción de filtro. Un solo chip que cicla: apagado → incluir → excluir.
 *
 * ─── Por qué el excluir NO es un segundo botón ───────────────────────────────
 * Lo era, y aparecía al seleccionar. Eso metía treinta y pico de píxeles en
 * medio de una fila de dieciocho chips que envuelve: los siguientes se corrían y
 * algunos saltaban de renglón, con el mouse todavía sobre el chip recién tocado.
 *
 * Ninguna variante de "segundo control" sobrevive a este espacio:
 * · reservarle el lugar a los dieciocho son dieciocho huecos vacíos que
 *   ensanchan la fila un renglón entero y desparejan la separación entre chips;
 * · colgarlo de la esquina tampoco entra — el mínimo de un botón de icono es
 *   casi el alto entero del chip, así que tapa la etiqueta y pisa al vecino.
 *
 * Un solo control que cicla no agrega nada al layout. Es además el patrón de los
 * filtros de GitHub, Linear o Jira: tocar incluye, volver a tocar excluye.
 *
 * ─── Por qué el excluido va TACHADO y no sólo en rojo ────────────────────────
 * El tachado no cambia el ancho del chip —que es de lo que se trata todo esto— y
 * es una señal de forma, no de color: el rojo solo no alcanza para quien no lo
 * distingue. El estado completo viaja además en `aria-label` y en el `title`.
 *
 * ─── Por qué NO usa `dimWhenUnselected` ─────────────────────────────────────
 * Esa prop apaga los chips sin elegir para que se distingan de los elegidos.
 * Sirve cuando hay unos pocos y varios prendidos a la vez; acá, con dieciocho
 * tipos y ninguno elegido al entrar, el filtro principal de la pantalla arranca
 * entero en gris y se lee como deshabilitado. El realce del chip elegido ya
 * alcanza para separarlo del resto.
 */
export const FilterOption = ({
                                 label,
                                 image,
                                 blankImage,
                                 selected,
                                 negated,
                                 hidden,
                                 onToggle,
                                 onNegate,
                             }: FilterOptionProps) => {
    /*
     * `onToggle` prende desde apagado y apaga desde cualquier estado; `onNegate`
     * invierte lo ya elegido. El ciclo se arma con esos dos, que es lo que las
     * secciones ya sabían hacer.
     */
    const cycle = () => {
        if (!onNegate || !selected || negated) return onToggle();
        return onNegate();
    };

    const state = !selected ? 'off' : negated ? 'excluded' : 'included';
    const next = onNegate
        ? {off: `Incluir ${label}`, included: `Excluir ${label}`, excluded: `Quitar ${label} del filtro`}[state]
        : (selected ? `Quitar ${label} del filtro` : `Incluir ${label}`);

    return (
        <ToggleChip label={label}
                    selected={selected}
                    onClick={cycle}
                    hidden={hidden}
                    title={next}
                    aria-label={state === 'excluded' ? `${label}, excluido` : label}
                    data-state={state}
                    className={cx(styles.option, hidden && styles.hidden)}
                    leading={image
                        ? <img className={styles.optionImage} data-blank={blankImage || undefined} src={image} alt={''}/>
                        : undefined}/>
    );
};

export interface FilterOptionsProps {
    /** Nombre accesible del grupo. `ChipGroup` lo exige. */
    label: string;
    children?: ReactNode;
}

export const FilterOptions = ({label, children}: FilterOptionsProps) => (
    <ChipGroup label={label} scrollOnMobile={false}>{children}</ChipGroup>
);

export interface SliderFieldProps {
    /** Rótulo a la izquierda. Sin él, el deslizador ocupa todo el ancho. */
    label?: ReactNode;
    min: number;
    max: number;
    step?: number;
    dots?: boolean;
    marks?: number[];
    defaultValue: [number, number];
    disabled?: boolean;
    onChange: (value: string) => void;
}

/** Un rango con su rótulo. Envuelve el skin de `rc-slider`. */
export const SliderField = ({label, min, max, step, dots, marks, defaultValue, disabled, onChange}: SliderFieldProps) => (
    <div className={styles.sliderField}>
        <div className={styles.sliderRow}>
            {!!label && <Text size={'sm'} weight={'semiBold'} className={styles.sliderLabel}>{label}</Text>}
            <div className={styles.sliderTrack}
                 data-with-marks={(marks?.length ?? 0) > 0 || undefined}
                 data-disabled={disabled || undefined}>
                <FilterSlider onChange={onChange}
                              defaultValue={defaultValue}
                              min={min}
                              max={max}
                              step={step}
                              dots={dots}
                              marks={marks?.reduce((acc: Record<number, number>, mark) => {
                                  acc[mark] = mark;
                                  return acc;
                              }, {})}/>
            </div>
        </div>
    </div>
);
