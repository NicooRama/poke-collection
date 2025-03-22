import { Card, EditButton, Text } from '@consus/react-ui';

import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { useIsAdmin } from "../../../../authentication/role/role.hooks";
import { PokemonPreviewsList } from '../PokemonPreviewsList/PokemonPreviewsList';
import moment from '../../../../core/moment.config';
import { StrUtils } from '@consus/js-utils';
import { renderEventStatus } from '../../event.utils';
import { EventChecklist } from '../../eventChecklists/eventChecklist.interface';

const StyledCard = styled(Card)`
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    gap: ${({ theme }: any) => theme.spacing.sm}px;
    padding: ${({ theme }: any) => theme.spacing.sm}px ${({ theme }: any) => theme.spacing.md}px;

    &:hover {
        cursor: pointer;
        background-color: ${({ theme }: any) => theme.colors.primary.light};

        .interactive-buttons-panel {
            opacity: 1;

            svg {
                display: flex;
            }
        }
    }
`

const ButtonsPanel = styled.div`
    position: absolute;
    top: 12px;
    right: 12px;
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

    return (<StyledCard {...props}>
        <StyledLink to={detailsUrl}>
            <Text size={'sm'} weight='semiBold' textAlign={'center'}>{eventChecklist.name}</Text>
        </StyledLink>
        {
            isAdmin &&
            <ButtonsPanel>
                <StyledLink to={editUrl}>
                    <EditButton onClick={() => {}} mini />
                </StyledLink>
            </ButtonsPanel>
        }
    </StyledCard>)
};
