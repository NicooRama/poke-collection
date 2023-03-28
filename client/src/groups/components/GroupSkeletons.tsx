/** @jsxImportSource @emotion/react */
import {mobileMediaQuery, SkeletonSquare } from '@consus/react-ui-v2';
import styled from '@emotion/styled';

const height = '119px';
const mediaHeight = '154px';

export const FirstGroupSquare = styled(SkeletonSquare)`
  margin-right: -8px;
  width: auto;
  border-radius: 0;
  border-top-left-radius: 4px;
  border-bottom-left-radius: 4px;
  height: ${height};

  @media (max-width: 320px) {
    height: ${mediaHeight};
  }
`
export const MiddleGroupSquare = styled(SkeletonSquare)`
  margin-left: -8px;
  margin-right: -8px;
  width: auto;
  border-radius: 0;
  height: ${height};

  @media (max-width: 320px) {
    height: ${mediaHeight};
  }
`
export const LastGroupSquare = styled(SkeletonSquare)`
  margin-left: -8px;
  width: auto;
  border-radius: 0;
  border-top-right-radius: 4px;
  border-bottom-right-radius: 4px;
  height: ${height};

  @media (max-width: 320px) {
    height: ${mediaHeight};
  }
`

export const UniqueGroupSquare = styled(SkeletonSquare)`
  height: ${height};

  @media (max-width: 320px) {
    height: ${mediaHeight};
  }
`

export const GroupSkeletons = () => {
    return (<>
        <FirstGroupSquare/>
        <MiddleGroupSquare/>
        <LastGroupSquare/>

        <FirstGroupSquare/>
        <MiddleGroupSquare/>
        <LastGroupSquare/>

        <FirstGroupSquare/>
        <LastGroupSquare/>

        <FirstGroupSquare/>
        <LastGroupSquare/>

        <FirstGroupSquare/>
        <LastGroupSquare/>

        <UniqueGroupSquare/>

        <FirstGroupSquare/>
        <LastGroupSquare/>

        <FirstGroupSquare/>
        <MiddleGroupSquare/>
        <LastGroupSquare/>

        <FirstGroupSquare/>
        <LastGroupSquare/>
    </>)
};
