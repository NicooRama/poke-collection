import {Text} from '@consus/react-ui';
import {LevelUpTrigger} from '../LevelUpTrigger/LevelUpTrigger';
import {TradeTrigger} from '../TradeTrigger/TradeTrigger';
import {UseItemTrigger} from '../UseItemTrigger/UseItemTrigger';
import {ItemHeld} from '../ItemHeld/ItemHeld';
import {Happiness} from '../Happiness/Happiness';
import {TimeOfDayCondition} from '../TimeOfDayCondition/TimeOfDayCondition';
import {TurnUpsideDownCondition} from '../TurnUpsideDownCondition/TurnUpsideDownCondition';
import {LocationCondition} from '../LocationCondition/LocationCondition';
import {SpinTrigger} from '../SpinTrigger/SpinTrigger';
import {KnowMove} from '../KnowMove/KnowMove';
import {EvolutionCondition} from '../../../collections/collection.interface';
import styles from './EvolutionDetails.module.css';

interface Props {
    evolutionCondition?: EvolutionCondition;
}

/**
 * Cómo se llega a este pokémon desde su ancestro.
 *
 * El disparador (subir de nivel, intercambiar, usar un objeto) y las condiciones
 * que lo acompañan van en un renglón; lo que no entra ahí —el movimiento que
 * tiene que conocer, el lugar donde tiene que estar— baja debajo.
 */
export const EvolutionDetails = ({evolutionCondition}: Props) => (
    <div className={styles.details}>
        <div className={styles.triggers}>
            {!evolutionCondition && <Text size={'xs'} color={'fade'}>Sin ancestro</Text>}
            {evolutionCondition?.type === 'level-up' && <LevelUpTrigger evolutionCondition={evolutionCondition}/>}
            {evolutionCondition?.type === 'trade' && <TradeTrigger evolutionCondition={evolutionCondition}/>}
            {evolutionCondition?.type === 'use-item' && <UseItemTrigger evolutionCondition={evolutionCondition}/>}
            {evolutionCondition?.type === 'spin' && <SpinTrigger evolutionCondition={evolutionCondition}/>}
            {!!evolutionCondition?.heldItem && <ItemHeld evolutionCondition={evolutionCondition}/>}
            {!!evolutionCondition?.happiness && <Happiness evolutionCondition={evolutionCondition}/>}
            {!!evolutionCondition?.timeOfDay && <TimeOfDayCondition evolutionCondition={evolutionCondition}/>}
            {!!evolutionCondition?.turnUpsideDown && <TurnUpsideDownCondition evolutionCondition={evolutionCondition}/>}
        </div>

        {!!evolutionCondition?.knowMove && <KnowMove evolutionCondition={evolutionCondition}/>}
        {!!evolutionCondition?.location && <LocationCondition evolutionCondition={evolutionCondition}/>}
    </div>
);
