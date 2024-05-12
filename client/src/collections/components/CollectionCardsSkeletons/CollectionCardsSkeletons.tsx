import React from 'react';


import styled from 'styled-components';
import {SkeletonSquare} from "@consus/react-ui";

const Container = styled.div`
`

export interface CollectionCardsSkeletonsProps {
    "data-testid"?: string;
}

const height = '150px !important';

export const CollectionCardsSkeletons = ({...props}: CollectionCardsSkeletonsProps) => {
    return (<>
        <SkeletonSquare height={height}/>
        <SkeletonSquare height={height}/>
        <SkeletonSquare height={height}/>
        <SkeletonSquare height={height}/>
        <SkeletonSquare height={height}/>
        <SkeletonSquare height={height}/>
    </>)
};
