import { GridContainer, mobileMediaQuery } from "@consus/react-ui";
import { FormDateInput } from "@consus/react-forms";
import styled from "styled-components";

const Container = styled(GridContainer)`
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: ${({ theme }: any) => theme.spacing.sm}px;

    ${mobileMediaQuery} {
        grid-template-columns: 1fr;
    }
`

export const EventDateInputs = () => {
    return (
        <Container>
            <FormDateInput name="startDate" label="Fecha de inicio" dateFormat="dd/MM/yyyy HH:mm" showTimeSelect timeIntervals={60} />
            <FormDateInput name="endDate" label="Fecha de fin" dateFormat="dd/MM/yyyy HH:mm" showTimeSelect timeIntervals={60} />
        </Container>
    )
}
