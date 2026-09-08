import {Card, Heading, Text} from '@consus/react-ui';
import {numberToRoman} from '@consus/js-utils';
import {cx} from '../../shared/styles/cx';
import {Generation} from '../generation.interface';
import styles from './GenerationCard.module.css';

interface Props {
    generation: Generation;
    active: boolean;
    onSelect: () => void;
}

/**
 * Una generación entre las que se puede elegir.
 *
 * ─── Por qué es un `<button>` ────────────────────────────────────────────────
 * Era una `EntityListCard` envuelta en un `ButtonWrapper` con el `onClick`
 * afuera: la tarjeta no se anunciaba como elegible ni decía cuál estaba elegida.
 * Ahora es un botón con `aria-pressed`, y el estado activo se marca con el borde
 * de marca además del fondo — el color solo no es una señal accesible.
 */
export const GenerationCard = ({generation, active, onSelect}: Props) => (
    <Card as={'button'}
          interactive={true}
          onClick={onSelect}
          aria-pressed={active}
          className={cx(styles.card, active && styles.active)}>
        <Heading level={2} size={'md'}>{numberToRoman(generation.number)}</Heading>
        <Text size={'sm'} color={'muted'}>Hasta el {generation.lastPokemon}</Text>
    </Card>
);
