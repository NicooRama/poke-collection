import {FlexContainer} from "../../../lib/@consus/react-ui/legacy";
import { Text } from "@consus/react-ui";
import { LevelUpTrigger } from "../LevelUpTrigger/LevelUpTrigger";
import { TradeTrigger } from "../TradeTrigger/TradeTrigger";
import { UseItemTrigger } from "../UseItemTrigger/UseItemTrigger";
import { ItemHeld } from "../ItemHeld/ItemHeld";
import { Happiness } from "../Happiness/Happiness";
import { TimeOfDayCondition } from "../TimeOfDayCondition/TimeOfDayCondition";
import { TurnUpsideDownCondition } from "../TurnUpsideDownCondition/TurnUpsideDownCondition";
import { LocationCondition } from "../LocationCondition/LocationCondition";
import { SpinTrigger } from "../SpinTrigger/SpinTrigger";
import { KnowMove } from "../KnowMove/KnowMove";
import { EvolutionCondition } from "../../../collections/collection.interface";

export const EvolutionDetails = ({ evolutionCondition }: { evolutionCondition: EvolutionCondition }) => {
    return (
        <FlexContainer direction='column'>
            <FlexContainer align={'center'} gap='sm'>
                {
                    !evolutionCondition && <Text size='xs' color='fade'>Sin ancestro</Text>
                }
                {evolutionCondition?.type === 'level-up' && <LevelUpTrigger evolutionCondition={evolutionCondition} />}
                {evolutionCondition?.type === 'trade' && <TradeTrigger evolutionCondition={evolutionCondition} />}
                {evolutionCondition?.type === 'use-item' && <UseItemTrigger evolutionCondition={evolutionCondition} />}
                {
                    evolutionCondition?.type === 'spin' && <SpinTrigger evolutionCondition={evolutionCondition} />
                }
                {
                    evolutionCondition?.heldItem && <ItemHeld evolutionCondition={evolutionCondition} />
                }
                {
                    evolutionCondition?.happiness && <Happiness evolutionCondition={evolutionCondition} />
                }
                {
                    evolutionCondition?.timeOfDay && <TimeOfDayCondition evolutionCondition={evolutionCondition} />
                }
                {
                    evolutionCondition?.turnUpsideDown && <TurnUpsideDownCondition evolutionCondition={evolutionCondition} />
                }
            </FlexContainer>
            {
                evolutionCondition?.knowMove && <FlexContainer gap='xs'>
                    <KnowMove evolutionCondition={evolutionCondition} />
                </FlexContainer>
            }
            {
                evolutionCondition?.location && <FlexContainer gap='xs'>
                    <LocationCondition evolutionCondition={evolutionCondition} />
                </FlexContainer>
            }
        </FlexContainer>
    )
}