import styled, {css} from "styled-components";

export const IsFromGoImg = styled.img<{ on: boolean }>`
    width: 25px;
    height: 25px;
    position: absolute;
    top: 10px;
    left: 10px;
    opacity: 0.2;
    ${({on}: any) => on && css`
        opacity: 1;
    `}

    cursor: pointer;
    transition-duration: 0.3s;

    &:hover {
        opacity: 1;
    }
`;
