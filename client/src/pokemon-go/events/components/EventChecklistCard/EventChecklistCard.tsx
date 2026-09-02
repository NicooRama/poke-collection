import { Card, EditButton, Text } from '@consus/react-ui';

import { Link } from 'react-router-dom';
import { useIsAdmin } from "../../../../authentication/role/role.hooks";
import { EventChecklist } from '../../eventChecklists/eventChecklist.interface';
import styles from './EventChecklistCard.module.css';
import {cx} from '../../../../shared/styles/cx';

export interface EventChecklistCardProps {
    eventChecklist: EventChecklist,
    detailsUrl: string;
    editUrl: string;
    "data-testid"?: string;
    [props: string]: any;
}

export const EventChecklistCard = ({
    eventChecklist,
    detailsUrl,
    editUrl,
    ...props
}: EventChecklistCardProps) => {
    const [isAdmin] = useIsAdmin();
    return (<Card {...props} className={cx(styles.styledCard, (props as {className?: string}).className)}>
        <Link className={styles.styledLink} to={detailsUrl}>
            <Text size={'sm'} weight='semiBold' textAlign={'center'}>{eventChecklist.name}</Text>
        </Link>
        {
            isAdmin &&
            <div className={styles.buttonsPanel}>
                <Link className={styles.styledLink} to={editUrl}>
                    <EditButton onClick={() => {}} mini variant={'secondary'} size={'sm'} />
                </Link>
            </div>
        }
    </Card>)
};
