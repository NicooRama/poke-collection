import { Pokeball } from "../pokeball.interface";
import styled from "styled-components";

const Img = styled.img`
    width: 30px;
    height: 30px;
`;

export const PokeballImage = ({pokeball}: {pokeball: Pokeball}) => {
    return (
        <Img src={pokeball.image} alt={pokeball.name}  />
    );
};