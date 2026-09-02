import {ComponentProps} from 'react';
import {SkeletonSquare} from '@consus/react-ui';
import {cx} from '../../shared/styles/cx';
import styles from './GroupSkeletons.module.css';

type Props = ComponentProps<typeof SkeletonSquare>;

export const FirstGroupSquare = ({className, ...props}: Props) => (
    <SkeletonSquare {...props} className={cx(styles.square, styles.first, className)}/>
);

export const MiddleGroupSquare = ({className, ...props}: Props) => (
    <SkeletonSquare {...props} className={cx(styles.square, styles.middle, className)}/>
);

export const LastGroupSquare = ({className, ...props}: Props) => (
    <SkeletonSquare {...props} className={cx(styles.square, styles.last, className)}/>
);

export const UniqueGroupSquare = ({className, ...props}: Props) => (
    <SkeletonSquare {...props} className={cx(styles.unique, className)}/>
);

export const GroupSkeletons = () => {
    return (<>
        <FirstGroupSquare/>
        <MiddleGroupSquare/>
        <LastGroupSquare/>

        <FirstGroupSquare/>
        <MiddleGroupSquare/>
        <LastGroupSquare/>

        <FirstGroupSquare/>
        <LastGroupSquare/>

        <FirstGroupSquare/>
        <LastGroupSquare/>

        <FirstGroupSquare/>
        <LastGroupSquare/>

        <UniqueGroupSquare/>

        <FirstGroupSquare/>
        <LastGroupSquare/>

        <FirstGroupSquare/>
        <MiddleGroupSquare/>
        <LastGroupSquare/>

        <FirstGroupSquare/>
        <LastGroupSquare/>
    </>)
};
