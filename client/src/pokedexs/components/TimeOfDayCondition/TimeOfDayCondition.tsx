import {faMoon, faSun} from '@fortawesome/free-solid-svg-icons';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {EvolutionCondition} from '../../../collections/collection.interface';
import {WithTooltip} from '../../../lib/@consus/react-ui/WithTooltip/WithTooltip';
import layout from '../evolutionCondition.module.css';

export interface TimeOfDayConditionProps {
    evolutionCondition: EvolutionCondition;
    'data-testid'?: string;
}

export const TimeOfDayCondition = ({evolutionCondition, ...props}: TimeOfDayConditionProps) => {
    const isDay = evolutionCondition.timeOfDay === 'day';
    const tooltipId = `${evolutionCondition.pokemonId}-time-of-day-condition`;
    return (
        <div data-testid={'time-of-day-condition'} className={layout.row} {...props}>
            <WithTooltip tooltipId={tooltipId} content={isDay ? 'At day' : 'At night'}>
                <FontAwesomeIcon icon={isDay ? faSun : faMoon} size={'xs'}/>
            </WithTooltip>
        </div>
    );
};
