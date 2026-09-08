import {Text} from '@consus/react-ui';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {faArrowUp} from '@fortawesome/free-solid-svg-icons';
import {EvolutionCondition} from '../../../collections/collection.interface';
import layout from '../evolutionCondition.module.css';
import styles from './LevelUpTrigger.module.css';

export interface LevelUpTriggerProps {
    evolutionCondition: EvolutionCondition;
    'data-testid'?: string;
}

export const LevelUpTrigger = ({evolutionCondition}: LevelUpTriggerProps) => (
    <div className={layout.rowBaseline}>
        <FontAwesomeIcon size={'xs'} icon={faArrowUp}/>
        <Text className={styles.levelText} size={'xs'}>Lv {evolutionCondition.level}</Text>
    </div>
);
