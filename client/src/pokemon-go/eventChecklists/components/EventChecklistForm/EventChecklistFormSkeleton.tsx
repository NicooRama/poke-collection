
import styled from 'styled-components';
import {SkeletonSquare} from "@consus/react-ui";

const Container = styled.div`
`

interface Props {
}

export const EventChecklistFormSkeleton = ({}: Props) => {
    return (<Container>
        <SkeletonSquare height={'500px'}/>
    </Container>)
};
