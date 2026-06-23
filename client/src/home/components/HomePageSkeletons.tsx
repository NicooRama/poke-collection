import {GroupGrid} from './homePaye.layout';
import {GroupCardSkeleton} from './GroupCardSkeleton';

const TILE_PATTERN = [3, 1, 2, 1, 3, 2, 1, 2, 3, 1, 2, 1, 3, 2, 1, 2, 3, 1];

export const HomePageSkeletons = () => {
    return (<GroupGrid>
        {TILE_PATTERN.map((tiles, index) => (
            <GroupCardSkeleton key={index} tiles={tiles}/>
        ))}
    </GroupGrid>)
};
