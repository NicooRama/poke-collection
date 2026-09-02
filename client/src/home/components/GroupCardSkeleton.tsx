import {SkeletonSquare} from "@consus/react-ui";
import styles from "./GroupCardSkeleton.module.css";

interface Props {
    tiles?: number;
}

export const GroupCardSkeleton = ({tiles = 2}: Props) => {
    return (<div className={styles.card}>
        <SkeletonSquare height={'14px'} width={'60%'}/>
        <div className={styles.tiles}>
            {Array.from({length: tiles}).map((_, index) => (
                <SkeletonSquare key={index} height={'96px'} width={'72px'}/>
            ))}
        </div>
    </div>)
};
