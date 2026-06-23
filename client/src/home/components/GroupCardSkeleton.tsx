import {SkeletonSquare} from "@consus/react-ui";
import styled from "styled-components";

const Card = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({theme}: any) => theme.spacing.sm}px;
  padding: ${({theme}: any) => theme.spacing.sm}px;
  border: 1px solid ${({theme}: any) => theme.colors.border};
  border-radius: ${({theme}: any) => theme.borderRadius}px;
  background-color: ${({theme}: any) => theme.colors.card.background};
`

const Tiles = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({theme}: any) => theme.spacing.xs}px;
`

interface Props {
    tiles?: number;
}

export const GroupCardSkeleton = ({tiles = 2}: Props) => {
    return (<Card>
        <SkeletonSquare height={'14px'} width={'60%'}/>
        <Tiles>
            {Array.from({length: tiles}).map((_, index) => (
                <SkeletonSquare key={index} height={'96px'} width={'72px'}/>
            ))}
        </Tiles>
    </Card>)
};
