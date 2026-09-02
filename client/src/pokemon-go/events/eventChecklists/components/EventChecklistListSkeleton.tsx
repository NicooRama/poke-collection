import {SkeletonCardList, SkeletonPagination, entityCardsListStyles} from "@consus/react-ui";
import {cx} from "../../../../shared/styles/cx";
import styles from "./listSkeleton.module.css";

export const EventChecklistListSkeleton = () => {
    return (<div className={cx(styles.container, entityCardsListStyles)}>
        <SkeletonCardList quantity={8} cardHeight={'88px'}/>
        <SkeletonPagination />
    </div>)
};
