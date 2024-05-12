import React from 'react';


import styled from 'styled-components';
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
