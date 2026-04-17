import styled, {css} from "styled-components";

export const SpecialVariantImage = styled.img<{ on: boolean }>`
    width: 25px;
    height: 25px;
    position: absolute;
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

export const IsFromGoImage = styled(SpecialVariantImage)`
    top: 10px;
    left: 10px;
`

export const IsAlphaImage = styled(SpecialVariantImage)`
    top: 35px;
    left: 10px;
`
