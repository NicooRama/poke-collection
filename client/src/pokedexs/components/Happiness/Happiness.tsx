import {faSmileBeam} from '@fortawesome/free-regular-svg-icons';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {Text} from '@consus/react-ui';
import {EvolutionCondition} from '../../../collections/collection.interface';
import {WithTooltip} from '../../../lib/@consus/react-ui/WithTooltip/WithTooltip';
import layout from '../evolutionCondition.module.css';

export interface HappinessProps {
    evolutionCondition: EvolutionCondition;
    'data-testid'?: string;
}

export const Happiness = ({evolutionCondition, ...props}: HappinessProps) => {
    const tooltipId = `${evolutionCondition.pokemonId}-happiness-${evolutionCondition.happiness}`;
    return (
        <div data-testid={'happiness'} className={layout.row} {...props}>
            <FontAwesomeIcon size={'xs'} icon={faSmileBeam}/>
            <WithTooltip tooltipId={tooltipId} content={'Happiness'}>
                <Text size={'xxs'}>{evolutionCondition.happiness}</Text>
            </WithTooltip>
        </div>
    );
};
