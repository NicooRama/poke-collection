import {EntityListCard, Text} from '@consus/react-ui';
import {cx} from "../../shared/styles/cx";
import {Generation} from "../generation.interface";
import {numberToRoman} from "@consus/js-utils";
import styles from './GenerationCard.module.css';

interface Props {
    generation: Generation;
    active: boolean;
}

export const GenerationCard = ({generation, active}: Props) => {
    return (
        <EntityListCard className={cx(styles.styledEntityListCard, active && styles.active)}>
            <div className={styles.content}>
                <Text size={'lg'} weight={'semiBold'}>{numberToRoman(generation.number)}</Text>
                <Text size={'sm'}>Hasta el {generation.lastPokemon}</Text>
            </div>
        </EntityListCard>
    )
};
