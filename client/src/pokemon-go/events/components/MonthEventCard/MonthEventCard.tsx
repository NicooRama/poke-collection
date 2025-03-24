import { TrashButton, Card, EditButton, Text, ConfirmationPopoverButton } from '@consus/react-ui';

import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { useIsAdmin } from "../../../../authentication/role/role.hooks";
import { MonthEvent } from '../../monthEvents/monthEvent.interface';
import { getMonthEventHandler, monthEventTitle } from '../../monthEvents/monthEvent.utils';
import { PokemonPreviewsList } from '../PokemonPreviewsList/PokemonPreviewsList';
import moment from '../../../../core/moment.config';
import { StrUtils } from '@consus/js-utils';
import { EventDateCountdown } from '../EventDateCountdown/EventDateCountdown';

const StyledCard = styled(Card)`
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    gap: ${({ theme }: any) => theme.spacing.sm}px;
    padding: ${({ theme }: any) => theme.spacing.sm}px ${({ theme }: any) => theme.spacing.md}px;

    &:hover {
        .interactive-buttons-panel {
            opacity: 1;
            transition: opacity 0.3s ease-in-out;

            svg {
                display: flex;
            }
        }
    }
`

const ButtonsPanel = styled.div`
    opacity: 0;
    position: absolute;
    top: 12px;
    right: 12px;
    display: flex;
    gap: ${({ theme }: any) => theme.spacing.xs}px;
    align-items: center;
`

const StyledLink = styled(Link)`
    width: 100%;
    text-decoration: none;
    display: flex;
    flex-direction: column;
    place-items: center;
    justify-content: center;
    transition-duration: 0.3s;
`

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

    return (<StyledCard {...props}>
        <StyledLink to={detailsUrl}>
            <Text size={'md'} weight='semiBold' textAlign={'center'}>{monthEventTitle(monthEvent)}</Text>
        </StyledLink>
        <PokemonPreviewsList eventPokemons={handler.getPokemons(monthEvent)} />
        <Text size={'sm'} textAlign={'center'} color='fade'>
            {StrUtils.firstCapitalize(moment(monthEvent.startDate).format('ddd DD [de] MMMM [a las] HH:mm'))}
        </Text>
        <EventDateCountdown monthEvent={monthEvent} />
        {
            isAdmin &&
            <ButtonsPanel className='interactive-buttons-panel'>
                <StyledLink to={editUrl}>
                    <EditButton onClick={() => { }} mini />
                </StyledLink>
                <ConfirmationPopoverButton
                    onAccept={() => onRemove(monthEvent._id)}
                    message={'¿Estás seguro que querés eliminar el evento del mes?'}
                >
                    {
                        ({ onClick }) => <TrashButton onClick={onClick} mini circle={false} variant='primary' />
                    }
                </ConfirmationPopoverButton>
            </ButtonsPanel>
        }
    </StyledCard>)
};
