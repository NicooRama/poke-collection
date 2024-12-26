import styled from 'styled-components';
import {SkeletonCardList} from "@consus/react-ui";
import {SkeletonPagination} from "@consus/react-ui";
import {entityCardsListStyles} from '@consus/react-ui';

const Container = styled.div`
    display: grid;
  grid-template-columns: 1fr;
  grid-gap: ${({theme}: any) => theme.spacing.sm}px;
  ${entityCardsListStyles}
`

export const EventChecklistListSkeleton = () => {
    return (<Container>
        <SkeletonCardList quantity={8} cardHeight={'88px'}/>
        <SkeletonPagination />
    </Container>)
};

