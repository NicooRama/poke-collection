import { mobileMediaQuery } from "@consus/react-ui"
import styled, { css } from "styled-components"

export const Content = styled.div`
  display: flex;
  gap: 16px;
  flex-direction: column;
  position: relative;
`

export const LeftColumn = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  grid-gap: ${({theme}: any) => theme.spacing.sm}px;
  width: fit-content;
  position: fixed;
  left: 5%;

  @media (max-width: 1880px) {
    display: none;
  }
`

export const VariantsContainer = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr 1fr 1fr;
  grid-gap: 12px;
  align-items: center;
  
  ${mobileMediaQuery} {
    grid-template-columns: 1fr 1fr;
  }
`
export const SearchContainer = styled.div`
  display: grid;
  grid-template-columns: 1fr auto auto;
  gap: 12px;

  ${mobileMediaQuery} {
    grid-template-columns: 1fr;
    justify-content: stretch;
  }
`

export const Pokemons = styled.div<{type?: 'compact' | 'large'}>`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
  gap: 16px;

  ${({type}: any) => type === 'large' && css`
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  `}
`

