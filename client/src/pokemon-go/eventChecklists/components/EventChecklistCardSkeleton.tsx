
import {mobileMediaQuery, SkeletonSquareCard} from "@consus/react-ui";
import styled from 'styled-components';

const StyledSkeletonSquareCard = styled(SkeletonSquareCard)`
  grid-area: details;
  height: 400px;
  ${mobileMediaQuery} {
    height: 250px;
  }
`

export const EventChecklistCardSkeleton = () => {
    return (<StyledSkeletonSquareCard height={'100%'}>
    </StyledSkeletonSquareCard>)
};
