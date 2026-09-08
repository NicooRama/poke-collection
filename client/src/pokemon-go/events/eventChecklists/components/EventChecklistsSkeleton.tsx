import {AutoGrid, SkeletonSquare} from '@consus/react-ui';

/**
 * Ocupa la misma grilla y el mismo alto que las tarjetas reales.
 *
 * El `SkeletonLoader` recibía un `<div/>` vacío: mientras cargaba, la pantalla
 * quedaba en blanco sin decir que estaba trabajando.
 */
const placeholders = Array.from({length: 8});

export const EventChecklistsSkeleton = () => (
    <AutoGrid minItemWidth={240} gap={'md'}>
        {placeholders.map((_, index) => (
            <SkeletonSquare key={index} height={'132px !important'}/>
        ))}
    </AutoGrid>
);
