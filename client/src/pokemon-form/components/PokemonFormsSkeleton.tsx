import {AutoGrid, SkeletonSquare} from '@consus/react-ui';

/**
 * Ocupa la misma grilla y el mismo alto que las tarjetas reales.
 *
 * El `SkeletonLoader` recibía un `<div/>` vacío: mientras cargaba el catálogo
 * la pantalla quedaba en blanco, sin decir que estaba trabajando.
 */
const placeholders = Array.from({length: 12});

export const PokemonFormsSkeleton = () => (
    <AutoGrid minItemWidth={180} gap={'md'}>
        {placeholders.map((_, index) => (
            <SkeletonSquare key={index} height={'188px !important'}/>
        ))}
    </AutoGrid>
);
