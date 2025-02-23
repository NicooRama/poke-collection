import React from 'react';
import {Card, EditButton, Text} from '@consus/react-ui';

import styled from 'styled-components';
import {useIsAdmin} from "../../../../authentication/role/role.hooks";
import {Link} from 'react-router-dom';

const StyledCard = styled(Card)`
    padding: 0;

    &:hover {
        cursor: pointer;
        background-color: ${({theme}: any) => theme.colors.primary.light};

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
    height: 100%;
    width: 100%;
    text-decoration: none;
    display: flex;

    flex-direction: column;
    place-items: center;
    justify-content: center;
    transition-duration: 0.3s;
`

export interface EventCardProps {
    name: string;
    detailsUrl: string;
    editUrl: string;
    "data-testid"?: string;
    [props: string]: any;
}

export const EventCard = ({
                              name,
                              detailsUrl,
                              editUrl,
                              ...props
                          }: EventCardProps) => {
    const [isAdmin] = useIsAdmin();

    return (<StyledCard {...props}>
        <StyledLink to={detailsUrl}>
            <Text size={'sm'} weight={'semiBold'}>{name}</Text>
        </StyledLink>
        {
            isAdmin &&
            <ButtonsPanel>
                <StyledLink to={editUrl}>
                    <EditButton onClick={() => {
                    }} mini/>
                </StyledLink>
            </ButtonsPanel>
        }
    </StyledCard>)
};
