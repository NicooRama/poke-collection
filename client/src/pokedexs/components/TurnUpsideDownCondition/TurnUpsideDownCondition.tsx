import {faMobileAlt} from '@fortawesome/free-solid-svg-icons';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {EvolutionCondition} from '../../../collections/collection.interface';
import {WithTooltip} from '../../../lib/@consus/react-ui/WithTooltip/WithTooltip';
import layout from '../evolutionCondition.module.css';
import styles from './TurnUpsideDownCondition.module.css';

export interface TurnUpsideDownConditionProps {
    evolutionCondition: EvolutionCondition;
    'data-testid'?: string;
}

export const TurnUpsideDownCondition = ({evolutionCondition, ...props}: TurnUpsideDownConditionProps) => {
    const tooltipId = `${evolutionCondition.pokemonId}-turn-upside-down-condition`;
    return (
        <div data-testid={'turn-upside-down-condition'} className={layout.row} {...props}>
            <WithTooltip tooltipId={tooltipId} content={'Turn upside down (invert the screen)'}>
                <FontAwesomeIcon className={styles.styledFontAwesomeIcon} size={'lg'} icon={faMobileAlt}/>
            </WithTooltip>
        </div>
    );
};
