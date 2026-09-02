import React from 'react';
import {SkeletonSquare} from "@consus/react-ui";

const height = '150px !important';

export const CollectionCardsSkeletons = () => {
    return (<>
        <SkeletonSquare height={height}/>
        <SkeletonSquare height={height}/>
        <SkeletonSquare height={height}/>
        <SkeletonSquare height={height}/>
        <SkeletonSquare height={height}/>
        <SkeletonSquare height={height}/>
    </>)
};
