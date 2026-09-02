
import {SkeletonSquare} from "@consus/react-ui";
import styles from './CollectionFormSkeleton.module.css';

interface Props {
}

export const CollectionFormSkeleton = ({}: Props) => {
    return (<div className={styles.container}>
        <SkeletonSquare height={'500px'}/>
    </div>)
};
