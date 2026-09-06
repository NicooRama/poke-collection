
import {Card, Text} from "@consus/react-ui";
import {CardFooter} from "../../../../lib/@consus/react-ui/legacy";
import { EventChecklist } from '../eventChecklist.interface';
import styles from './EventChecklistCard.module.css';

interface Props {
    eventChecklist: EventChecklist;
    onDetailsClick: () => void;
    onRemove: (eventChecklist: EventChecklist) => Promise<void>;
}

export const EventChecklistCard = ({
                                eventChecklist,
                                onDetailsClick,
                                onRemove}: Props) => {
    return (<Card className={styles.styledCard}>
        <div className={styles.container}>
            <div className={styles.headerContainer}>
                <Text size={'sm'} weight={'semiBold'}>{ eventChecklist.name}</Text>
            </div>
        </div>
        <CardFooter editLink={`/go/event-checklist/${ eventChecklist._id}/editar`}
                    actionText={'Ver detalle'}
                    showActionButton={true}
                    onActionClick={onDetailsClick}
                    confirmationRemoveMessage={'¿Estás seguro que querés eliminar el checklist de evento?'}
                    editTitle={"Editar checklist de evento"} removeTitle={"Eliminar checklist de evento"} onClickRemove={async() => await onRemove(eventChecklist)}/>
    </Card>)
};
