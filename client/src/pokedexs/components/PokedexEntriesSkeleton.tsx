import {AutoGrid, SkeletonSquare} from '@consus/react-ui';

/** Ocupa la misma grilla y el mismo alto que las entradas reales. */
const placeholders = Array.from({length: 24});

export const PokedexEntriesSkeleton = () => (
    <AutoGrid minItemWidth={132} gap={'md'}>
        {placeholders.map((_, index) => (
            <SkeletonSquare key={index} height={'196px !important'}/>
        ))}
    </AutoGrid>
);
