import styled from 'styled-components';
import {design} from '../game.design';

/**
 * Anillo de progreso con `conic-gradient` y un disco blanco encima, como en el
 * diseño. El mínimo de 3% evita que un pokedex recién empezado se vea vacío.
 */
const Ring = styled.div<{ $percent: number; $size: number }>`
    width: ${({$size}) => $size}px;
    height: ${({$size}) => $size}px;
    border-radius: 50%;
    background: conic-gradient(${design.accent} ${({$percent}) => Math.max($percent, 3)}%, ${design.borderCard} 0);
    display: flex;
    align-items: center;
    justify-content: center;
    flex: 0 0 auto;
`;

const Inner = styled.div<{ $size: number }>`
    width: ${({$size}) => $size - 10}px;
    height: ${({$size}) => $size - 10}px;
    border-radius: 50%;
    background: ${design.white};
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 11px;
    font-weight: 800;
    color: ${design.text};
`;

interface Props {
    percent: number;
    size?: number;
}

export const ProgressRing = ({percent, size = 42}: Props) => (
    <Ring $percent={percent} $size={size}>
        <Inner $size={size}>{percent}%</Inner>
    </Ring>
);
