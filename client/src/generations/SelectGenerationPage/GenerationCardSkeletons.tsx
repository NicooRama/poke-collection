import {SkeletonSquare} from '@consus/react-ui';

/** Van adentro de la `AutoGrid`, así que no llevan grilla propia. */
const placeholders = Array.from({length: 9});

export const GenerationCardSkeletons = () => (<>
    {placeholders.map((_, index) => (
        <SkeletonSquare key={index} height={'101px !important'}/>
    ))}
</>);
