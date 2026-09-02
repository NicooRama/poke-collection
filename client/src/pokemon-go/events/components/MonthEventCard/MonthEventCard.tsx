import { TrashButton, Card, EditButton, Text, ConfirmationPopoverButton } from '@consus/react-ui';

import { Link } from 'react-router-dom';
import { useIsAdmin } from "../../../../authentication/role/role.hooks";
import { MonthEvent } from '../../monthEvents/monthEvent.interface';
import { getMonthEventHandler, monthEventTitle } from '../../monthEvents/monthEvent.utils';
import { PokemonPreviewsList } from '../PokemonPreviewsList/PokemonPreviewsList';
import moment from '../../../../core/moment.config';
import { StrUtils } from '@consus/js-utils';
import { EventDateCountdown } from '../EventDateCountdown/EventDateCountdown';
import styles from './MonthEventCard.module.css';
import {cx} from '../../../../shared/styles/cx';

export interface MonthEventCardProps {
    monthEvent: MonthEvent,
    detailsUrl: string;
    editUrl: string;
    "data-testid"?: string;
    [props: string]: any;
}

export const MonthEventCard = ({
    monthEvent,
    detailsUrl,
    editUrl,
    onRemove,
    ...props
}: MonthEventCardProps) => {
    const handler = getMonthEventHandler(monthEvent.type);
    const [isAdmin] = useIsAdmin();
    return (<Card {...props} className={cx(styles.styledCard, (props as {className?: string}).className)}>
        <Link className={styles.styledLink} to={detailsUrl}>
            <Text size={'md'} weight='semiBold' textAlign={'center'}>{monthEventTitle(monthEvent)}</Text>
        </Link>
        <PokemonPreviewsList eventPokemons={handler.getPokemons(monthEvent)} />
        <Text size={'sm'} textAlign={'center'} color='fade'>
            {StrUtils.firstCapitalize(moment(monthEvent.startDate).format('ddd DD [de] MMMM [a las] HH:mm'))}
        </Text>
        <EventDateCountdown monthEvent={monthEvent} />
        {
            isAdmin &&
            <div className={cx(styles.buttonsPanel, 'interactive-buttons-panel')}>
                <Link className={styles.styledLink} to={editUrl}>
                    <EditButton onClick={() => { }} mini variant={'secondary'} size={'sm'} />
                </Link>
                <ConfirmationPopoverButton
                    onAccept={() => onRemove(monthEvent._id)}
                    message={'¿Estás seguro que querés eliminar el evento del mes?'}
                >
                    {
                        ({ onClick }) => <TrashButton onClick={onClick} mini circle={false} size={'sm'} />
                    }
                </ConfirmationPopoverButton>
            </div>
        }
    </Card>)
};
