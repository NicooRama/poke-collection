import React from 'react';
import {Tooltip} from 'react-tooltip';
import styles from './WithTooltip.module.css';

export interface WithTooltipProps {
    tooltipId: string;
    content: string;
    children: any;
}

export const WithTooltip = ({tooltipId, content, children}: WithTooltipProps) => {
    const modifiedChildren = React.cloneElement(children, {
        ['data-tooltip-id']: tooltipId,
        ['data-tooltip-content']: content,
    });

    return (<>
        <Tooltip id={tooltipId} className={styles.tooltip}/>
        {modifiedChildren}
    </>);
};
