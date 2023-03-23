import { mobileMediaQuery } from "@consus/react-ui-v2"
import styled from "@emotion/styled"

export const CardsContainer = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, auto));
  grid-gap: ${({theme}: any) => theme.spacing.sm}px;

  ${mobileMediaQuery} {
    grid-template-columns: 1fr;
  }
`

export const Content = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  grid-gap: ${({theme}: any) => theme.spacing.sm}px;
`
