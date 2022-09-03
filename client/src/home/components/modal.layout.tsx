import { mobileMediaQuery } from "@consus/react-ui-v2"
import styled from "@emotion/styled"

export const modalStyles = {
    content: {
        width: 'fit-content'
    }
}

export const ModalContainer = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  grid-gap: ${({theme}: any) => theme.spacing.sm}px;
  width: 910px;

  ${mobileMediaQuery} {
    width: inherit;
  }
`

