import { Pokeball } from "../pokeball.interface";
import styled, { css } from "styled-components";

const Img = styled.img<{ active?: boolean }>`
    width: 30px;
    height: 30px;
    cursor: pointer;

    ${({ active }) => active && css`
        transform: scale(1.4);
    `}
`;

const Container = styled.div`
    display: flex;
    position: relative;
`;  

const Order = styled.div<{active?: boolean}>`
    display: ${({active}) => active ? 'flex' : 'none'};
    position: absolute;
    top: -8px;
    right: -8px;
    background-color: black;
    color: white;
    width: 20px;
    height: 20px;
    align-items: center;
    justify-content: center;
    border-radius: 100%;
    font-size: 12px;
`;

interface Props {
    pokeball: Pokeball;
    onClick?: () => void;
    active?: boolean;
    order?: number;
}

export const PokeballImage = ({ pokeball, onClick, active, order, ...props }: Props) => {
    return (
        <Container>
            <Img src={pokeball.image} alt={pokeball.name} active={active} {...props} onClick={onClick} />
            {active && order && <Order active={active}>{order}</Order>}
        </Container>
    );
};