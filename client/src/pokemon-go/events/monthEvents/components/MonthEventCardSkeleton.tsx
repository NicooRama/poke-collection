
import {SkeletonSquareCard} from '@consus/react-ui';
import styles from './MonthEventCardSkeleton.module.css';

export const MonthEventCardSkeleton = () => {
    return (<SkeletonSquareCard className={styles.styledSkeletonSquareCard} height={'100%'}>
    </SkeletonSquareCard>)
};
