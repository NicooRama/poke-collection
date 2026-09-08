import {SkeletonSquare} from '@consus/react-ui';
import styles from './PokeballListSkeleton.module.css';

/** Ocupa el mismo alto y el mismo ritmo que las filas reales del catálogo. */
const placeholders = Array.from({length: 8});

export const PokeballListSkeleton = () => (
    <div className={styles.list}>
        {placeholders.map((_, index) => (
            <SkeletonSquare key={index} height={'56px !important'}/>
        ))}
    </div>
);
