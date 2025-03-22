import styled from "styled-components";
import { FormSelect } from "@consus/react-forms";

export const SectionContainer = styled.div`
    display: flex;
    flex-direction: column;
    border: 1px solid ${({ theme }: any) => theme.colors.gray.lighten};
    padding: ${({ theme }: any) => theme.spacing.xs}px;
    border-radius: ${({ theme }: any) => theme.borderRadius}px;
`

export const MonthEventFormSelect = styled(FormSelect)`
    width: 100%;
`