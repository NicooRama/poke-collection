import styled from 'styled-components';

export const PokemonCardsContainer = styled.div`
    display: flex;
    gap: ${({theme}: any) => theme.spacing.md}px;
    flex-direction: row;
    flex-wrap: wrap;
    justify-content: center;
` 