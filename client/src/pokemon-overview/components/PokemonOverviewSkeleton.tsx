import {AutoGrid, SkeletonSquare} from '@consus/react-ui';

/** Ocupa la misma grilla y el mismo alto que las tarjetas reales. */
const placeholders = Array.from({length: 24});

export const PokemonOverviewSkeleton = () => (
    <AutoGrid minItemWidth={140} gap={'md'}>
        {placeholders.map((_, index) => (
            <SkeletonSquare key={index} height={'170px !important'}/>
        ))}
    </AutoGrid>
);
