import styled from 'styled-components';
import {SkeletonCardList} from "@consus/react-ui";
import {SkeletonSquare} from "@consus/react-ui";
import {entityCardsListStyles} from '@consus/react-ui';

const Container = styled.div`
    display: grid;
  grid-template-columns: 1fr;
  grid-gap: ${({theme}: any) => theme.spacing.sm}px;
  ${entityCardsListStyles}
`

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

