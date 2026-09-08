import {Text} from '@consus/react-ui';
import {EvolutionCondition} from '../../../collections/collection.interface';
import layout from '../evolutionCondition.module.css';
import styles from './KnowMove.module.css';

export interface KnowMoveProps {
    evolutionCondition: EvolutionCondition;
    'data-testid'?: string;
}

export const KnowMove = ({evolutionCondition, ...props}: KnowMoveProps) => (
    <div data-testid={'know-move'} className={layout.stack} {...props}>
        <Text className={styles.styledText} size={'xxs'} color={'fade'}>Conociendo</Text>
        <Text className={styles.styledText} size={'xxs'}>{evolutionCondition.knowMove.displayName}</Text>
    </div>
);
