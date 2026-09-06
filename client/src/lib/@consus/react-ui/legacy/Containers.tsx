import {ComponentPropsWithoutRef, CSSProperties, forwardRef} from 'react';
import {SpacingType, useIsMobile} from '@consus/react-ui';
import {cx} from '../../../../shared/styles/cx';
import styles from './legacy.module.css';

/** La escala de espaciado de la librería, resuelta a la custom property. */
const SPACE: Record<string, string> = {
    none: '0',
    xxs: 'var(--consus-space-1)',
    xs: 'var(--consus-space-2)',
    sm: 'var(--consus-space-3)',
    md: 'var(--consus-space-4)',
    lg: 'var(--consus-space-5)',
    xlg: 'var(--consus-space-6)',
    x1: 'var(--consus-space-7)',
    x2: 'var(--consus-space-8)',
    x3: 'var(--consus-space-9)',
    x4: 'var(--consus-space-10)',
};

/**
 * Un valor de espaciado: token de la escala, o una medida cualquiera.
 *
 * Los originales lo resolvían a clase cuando era token y a estilo inline cuando
 * no. Acá va siempre inline: son componentes en vías de borrarse y el CSS de la
 * librería ya no trae garantía de emitir esas clases.
 */
const space = (value?: SpacingType | number | string) => {
    if (value === undefined) return undefined;
    if (typeof value === 'number') return `${value}px`;
    return SPACE[value] ?? value;
};

/** `start`/`end` son los nombres de la librería; flexbox los quiere como `flex-*`. */
const alignment = (value?: string) => {
    if (!value) return undefined;
    if (value === 'start' || value === 'end') return `flex-${value}`;
    return value;
};

/** `columns={4}` son cuatro columnas iguales; un string es un `grid-template` literal. */
const templateColumns = (value?: number | string) => {
    if (value === undefined) return undefined;
    return typeof value === 'number' ? `repeat(${value}, minmax(0, 1fr))` : value;
};

/**
 * Mezcla ignorando las claves en `undefined`.
 *
 * Un spread normal no sirve acá: una prop que no se pasó llega como `undefined`
 * y PISA el default. Es lo que hacía `mergeDefined` en la librería.
 */
const mergeDefined = <T extends object>(...sources: (T | false | undefined)[]): T =>
    sources.reduce<T>((acc, source) => {
        if (!source) return acc;
        for (const [key, value] of Object.entries(source)) {
            if (value !== undefined) (acc as Record<string, unknown>)[key] = value;
        }
        return acc;
    }, {} as T);

interface StyleProps {
    gap?: SpacingType | number | string;
    align?: string;
    justify?: string;
    padding?: SpacingType | number | string;
    margin?: SpacingType | number | string;
    center?: boolean;
    right?: boolean;
}

const commonStyle = ({gap, align, justify, padding, margin, center, right}: StyleProps): CSSProperties => ({
    gap: space(gap),
    alignItems: alignment(align),
    justifyContent: right ? 'flex-end' : center ? 'center' : alignment(justify),
    padding: space(padding),
    margin: space(margin),
});

export interface ContainerProps extends ComponentPropsWithoutRef<'div'> {}

/** El ancho de página de v4: centrado, 1128px, con su propio margen vertical. */
export const Container = forwardRef<HTMLDivElement, ContainerProps>(function Container(
    {className, ...props},
    ref,
) {
    return <div ref={ref} className={cx(styles.container, className)} {...props}/>;
});

interface FlexStyleProps extends StyleProps {
    direction?: CSSProperties['flexDirection'];
    wrap?: CSSProperties['flexWrap'];
    grow?: number;
    shrink?: number;
}

export interface FlexContainerProps
    extends FlexStyleProps,
        Omit<ComponentPropsWithoutRef<'div'>, keyof FlexStyleProps | 'color'> {
    /** Overrides por debajo del corte mobile. */
    mobile?: FlexStyleProps;
}

export const FlexContainer = forwardRef<HTMLDivElement, FlexContainerProps>(function FlexContainer(
    {direction, wrap, grow, shrink, gap, align, justify, padding, margin, center, right, mobile, className, style, ...props},
    ref,
) {
    const isMobile = useIsMobile();
    const resolved = mergeDefined<FlexStyleProps>(
        {direction: 'row', gap: 'sm', wrap: 'nowrap'},
        {direction, wrap, grow, shrink, gap, align, justify, padding, margin, center, right},
        isMobile && mobile,
    );

    return (
        <div ref={ref}
             className={cx(styles.flex, className)}
             style={{
                 flexDirection: resolved.direction,
                 flexWrap: resolved.wrap,
                 flexGrow: resolved.grow,
                 flexShrink: resolved.shrink,
                 ...commonStyle(resolved),
                 ...style,
             }}
             {...props}/>
    );
});

interface GridStyleProps extends StyleProps {
    columns?: number | string;
    rows?: number | string;
    rowGap?: SpacingType | number | string;
    columnGap?: SpacingType | number | string;
}

export interface GridContainerProps
    extends GridStyleProps,
        Omit<ComponentPropsWithoutRef<'div'>, keyof GridStyleProps | 'color'> {
    /** Overrides por debajo del corte mobile. */
    mobile?: GridStyleProps;
}

export const GridContainer = forwardRef<HTMLDivElement, GridContainerProps>(function GridContainer(
    {columns, rows, rowGap, columnGap, gap, align, justify, padding, margin, center, right, mobile, className, style, ...props},
    ref,
) {
    const isMobile = useIsMobile();
    const resolved = mergeDefined<GridStyleProps>(
        {gap: 'sm', columns: 1},
        {columns, rows, rowGap, columnGap, gap, align, justify, padding, margin, center, right},
        isMobile && mobile,
    );

    return (
        <div ref={ref}
             className={cx(styles.grid, className)}
             style={{
                 gridTemplateColumns: templateColumns(resolved.columns),
                 gridTemplateRows: templateColumns(resolved.rows),
                 rowGap: space(resolved.rowGap),
                 columnGap: space(resolved.columnGap),
                 ...commonStyle(resolved),
                 ...style,
             }}
             {...props}/>
    );
});
