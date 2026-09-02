import {SkeletonSquare} from "@consus/react-ui";

const height = '150px !important';

export const PokedexListSkeleton = () => {
    return (<>
        <SkeletonSquare height={height}/>
        <SkeletonSquare height={height}/>
        <SkeletonSquare height={height}/>
        <SkeletonSquare height={height}/>
        <SkeletonSquare height={height}/>
        <SkeletonSquare height={height}/>
    </>)
};
