
import {Card, Text} from '@consus/react-ui';
import { Pokedex } from '../pokedex.interface';
import styles from './PokedexCard.module.css';

interface Props {
  pokedex: Pokedex;
  onClick: (pokedex: Pokedex) => void;
}

export const PokedexCard = ({
  pokedex,
  onClick }: Props) => {
  return (<Card className={styles.pokedexCardContainer} onClick={() => onClick(pokedex)}>
    <Text size={'lg'} weight={'semiBold'}>{pokedex.name}</Text>
    <Text size={'xs'}>{pokedex.region}</Text>
    <Text size={'sm'}>{pokedex.entriesNumber}</Text>
  </Card>)
};
