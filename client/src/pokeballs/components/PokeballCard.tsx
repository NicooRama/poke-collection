import { Pokeball } from '../pokeball.interface';
import {EntityListCard, Text} from "@consus/react-ui";
import {FlexContainer} from "../../lib/@consus/react-ui/legacy";
import { PokeballImage } from './PokeballImage';
import styles from './PokeballCard.module.css';

interface Props {
    pokeball: Pokeball;
    className?: string;
    onClickRemove: (event: any) => void;
    [props: string]: any;
}

export const PokeballCard = ({ pokeball, onClickRemove, className = '', ...props }: Props) => {
    return (
        <EntityListCard
            className={className}
            confirmationRemoveMessage={'¿Estas seguro que queres eliminar la pokeball?'}
            onClickRemove={onClickRemove}
            {...props}
        >
            <div className={styles.content}>
                <PokeballImage pokeball={pokeball} />
                <FlexContainer align={'center'} gap='xs'>
                    <Text size="sm" weight="semiBold">
                        {pokeball.name}
                    </Text>
                    <Text size="xs" color='fade'>
                        ({pokeball.key})
                    </Text>
                </FlexContainer>
            </div>
        </EntityListCard>
    );
};
