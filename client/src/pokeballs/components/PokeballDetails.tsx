import { Pokeball } from '../pokeball.interface';
import {Text} from "@consus/react-ui";
import {HeaderTitleCard, FlexContainer} from "../../lib/@consus/react-ui/legacy";
import { PokeballImage } from './PokeballImage';
import styles from './PokeballDetails.module.css';

interface Props {
    pokeball: Pokeball;
    onEditClick: () => void;
}

export const PokeballDetails = ({ pokeball, onEditClick }: Props) => {
    return (
        <div className={styles.container}>
            <HeaderTitleCard text={pokeball.name} showBadge={false} active={true} onEditClick={onEditClick} />
            <FlexContainer direction='column' gap='xs'>
                <Text size={'sm'} tag={'h2'}>Clave:</Text>
                <Text size={'sm'} weight={'semiBold'}>{pokeball.key}</Text>
            </FlexContainer>
            <FlexContainer direction='column' gap='xs'>
                <Text size={'sm'} tag={'h2'}>Imagen:</Text>
                <FlexContainer align={'center'}>
                    <PokeballImage pokeball={pokeball} />
                    <Text size={'sm'} weight={'semiBold'}>{pokeball.image}</Text>
                </FlexContainer>
            </FlexContainer>
        </div>
    );
};
