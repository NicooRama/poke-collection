import React from 'react';
import {Tooltip} from "react-tooltip";

import styled from 'styled-components';

const StyledTooltip = styled(Tooltip)`
    z-index: 2;
    max-width: 250px;
    text-align: center;
    text-transform: capitalize;
`;

export interface WithTooltipProps {
    tooltipId: string;
    content: string;
    children: any;
}

export const WithTooltip = ({tooltipId, content, children}:WithTooltipProps) => {
    const modifiedChildren = React.cloneElement(children, {
        ['data-tooltip-id']: tooltipId,
        ['data-tooltip-content']: content,
    });

    return (<>
        <StyledTooltip id={tooltipId}/>
        {modifiedChildren}
    </>)
};
