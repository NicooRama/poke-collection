import {faMapMarkerAlt} from '@fortawesome/free-solid-svg-icons';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {Text} from '@consus/react-ui';
import {EvolutionCondition} from '../../../collections/collection.interface';
import {WithTooltip} from '../../../lib/@consus/react-ui/WithTooltip/WithTooltip';
import layout from '../evolutionCondition.module.css';
import styles from './LocationCondition.module.css';

export interface LocationConditionProps {
    evolutionCondition: EvolutionCondition;
    'data-testid'?: string;
}

export const LocationCondition = ({evolutionCondition, ...props}: LocationConditionProps) => {
    const tooltipId = `${evolutionCondition.pokemonId}-location-condition`;
    return (
        <div data-testid={'location-condition'} className={layout.stack} {...props}>
            <div className={layout.row}>
                <WithTooltip tooltipId={tooltipId} content={'Location'}>
                    <FontAwesomeIcon size={'xs'} icon={faMapMarkerAlt}/>
                </WithTooltip>
                <Text className={styles.styledText} size={'xxs'} color={'fade'}>Estando en</Text>
            </div>
            <Text className={styles.styledText} size={'xxs'}>{evolutionCondition.location.displayName}</Text>
        </div>
    );
};
