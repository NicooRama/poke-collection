import {ComponentProps} from 'react';
import {FilterCard} from "../filter.layout";
import {fontAwesomeToIcon, Icon} from "@consus/react-ui";
import {faExclamation} from '@fortawesome/free-solid-svg-icons';
import {cx} from '../../../shared/styles/cx';
import styles from './NegateCard.module.css';

export type NegateCardSize = 'xs' | 'md';

interface ContainerProps extends ComponentProps<typeof FilterCard> {
    size?: NegateCardSize;
    onCorner?: boolean;
}

export const Container = ({size, onCorner, className, ...props}: ContainerProps) => (
    <FilterCard {...props}
                data-size={size}
                data-corner={onCorner || undefined}
                className={cx(styles.container, className)}/>
);

export interface NegateCardProps {
    active: boolean;
    onClick: (e?: any) => void;
    "data-testid"?: string;
    size?: NegateCardSize;
    onCorner?: boolean;
}

export const NegateCard = ({
                               active,
                               onClick,
                               onCorner = false,
                               size = 'md',
                               ...props
                           }: NegateCardProps) => {
    const iconSize = size === 'xs' ? 12 : 20;

    return (<Container active={active} onClick={onClick} size={size} onCorner={onCorner} {...props}>
        <Icon icon={fontAwesomeToIcon(faExclamation)} intent={'neutral'} width={iconSize} height={iconSize}/>
    </Container>)
};
