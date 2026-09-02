
import {SkeletonSquareCard} from '@consus/react-ui';
import styles from './EventChecklistCardSkeleton.module.css';

export const EventChecklistCardSkeleton = () => {
    return (<SkeletonSquareCard className={styles.styledSkeletonSquareCard} height={'100%'}>
    </SkeletonSquareCard>)
};
