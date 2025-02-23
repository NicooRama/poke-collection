import styled from "styled-components";

export const ListCardsContainer = styled.div`
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 300px));
    grid-template-rows: repeat(auto-fill, 150px);
    gap: ${({theme}: any) => theme.spacing.sm}px;
    justify-content: center;
    position: relative;

    & > div {
        height: auto;
        display: flex;
        gap: ${({theme}: any) => theme.spacing.xxs}px;
        flex-direction: column;
        place-items: center;
        place-content: center;
    }
`
