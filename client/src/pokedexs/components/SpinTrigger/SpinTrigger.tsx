import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {faFan} from '@fortawesome/free-solid-svg-icons';
import {EvolutionCondition} from '../../../collections/collection.interface';
import {WithTooltip} from '../../../lib/@consus/react-ui/WithTooltip/WithTooltip';
import layout from '../evolutionCondition.module.css';

export interface SpinTriggerProps {
    evolutionCondition: EvolutionCondition;
    'data-testid'?: string;
}

export const SpinTrigger = ({evolutionCondition, ...props}: SpinTriggerProps) => {
    const tooltipId = `${evolutionCondition.pokemonId}-spin-trigger`;
    return (
        <div className={layout.rowBaseline} {...props}>
            <WithTooltip tooltipId={tooltipId} content={'Spin'}>
                <FontAwesomeIcon size={'xs'} icon={faFan}/>
            </WithTooltip>
        </div>
    );
};
