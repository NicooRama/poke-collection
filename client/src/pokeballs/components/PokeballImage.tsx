import {Pokeball} from "../pokeball.interface";
import styles from "./PokeballImage.module.css";
import {cx} from '../../shared/styles/cx';

interface Props {
    pokeball: Pokeball;
    onClick?: () => void;
    active?: boolean;
    order?: number;
}

export const PokeballImage = ({pokeball, onClick, active, order, ...props}: Props) => {
    return (
        <div className={styles.container}>
            <img data-active={active || undefined}
                 src={pokeball.image}
                 alt={pokeball.name}
                 {...props} className={cx(styles.img, (props as {className?: string}).className)}
                 onClick={onClick}/>
            {active && order && <div className={styles.order}>{order}</div>}
        </div>
    );
};
