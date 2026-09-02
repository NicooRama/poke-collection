import {GridContainer} from '@consus/react-ui';
import { FormDateInput } from "@consus/react-forms";
import styles from './EventDateInputs.module.css';

export const EventDateInputs = () => {
    return (
        <GridContainer className={styles.container}>
            <FormDateInput name="startDate" label="Fecha de inicio" dateFormat="dd/MM/yyyy HH:mm" showTimeSelect timeIntervals={60} />
            <FormDateInput name="endDate" label="Fecha de fin" dateFormat="dd/MM/yyyy HH:mm" showTimeSelect timeIntervals={60} />
        </GridContainer>
    )
}
