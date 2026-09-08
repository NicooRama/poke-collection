import {AutoGrid, SkeletonSquare} from '@consus/react-ui';

/**
 * Ocupa la misma grilla y el mismo alto que las tarjetas reales.
 *
 * El `SkeletonLoader` recibía un `<div/>` vacío: mientras cargaban los cientos
 * de pokémon la pantalla quedaba en blanco, sin decir que estaba trabajando.
 */
const placeholders = Array.from({length: 18});

export const PokemonPickerSkeleton = () => (
    <AutoGrid minItemWidth={140} gap={'md'}>
        {placeholders.map((_, index) => (
            <SkeletonSquare key={index} height={'186px !important'}/>
        ))}
    </AutoGrid>
);
