
import {SkeletonSquare} from "@consus/react-ui";
import styles from './MonthEventFormSkeleton.module.css';

interface Props {
}

export const MonthEventFormSkeleton = ({}: Props) => {
    return (<div className={styles.container}>
        <SkeletonSquare height={'500px'}/>
    </div>)
};
