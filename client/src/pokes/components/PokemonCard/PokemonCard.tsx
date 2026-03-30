import React from 'react';
import { css } from "styled-components";
import styled from "styled-components";
import { PokemonFigure, Position } from "../../../groups/group.interface";
import { getIn } from "formik";
import { ThemeColorIndex, Text } from "@consus/react-ui";
import { Pokemon } from "../../../collections/collection.interface";
import { statusColorMap } from "../../../home/pokemon.utils";
import { PokemonImage } from "../PokemonImage/PokemonImage";
import { getPokemonImage } from "../../pokemon.utils";
import { PokemonId } from "./PokemonIdText";
import { PokemonCardContainer } from "./PokemonCardContainer";
import FemaleIcon from '../../../../public/assets/go/variants/female.png';

const Description = styled(Text)`
    position: absolute;
    width: 80%;
    text-align: center;
    top: 20px;
    left: 50%;
    transform: translateX(-50%);
    border: 1px solid ${({ theme }: any) => theme.colors.gray.dark};
    border-radius: ${({ theme }: any) => theme.borderRadius}px;
    background-color: ${({ theme }: any) => theme.colors.gray.light};
    padding: 2px 6px;
`

export interface PokemonCardProps {
    pokemon: PokemonFigure | Pokemon;
    size?: 'small' | 'medium';
    imageVariant?: 'normal' | 'shiny'
    children?: any;
    "data-testid"?: string;
    female?: boolean;
    showId?: boolean;
    description?: string;
    [props: string]: any;
}

const FemaleImg = styled.img`
    width: 25px;
    height: 25px;
    position: absolute;
    top: 10px;
    right: 15px;
`;

export const PokemonCard = ({ children,
    pokemon,
    size = 'medium',
    variants,
    imageVariant = 'normal',
    showId = true,
    female,
    description,
    ...props }: PokemonCardProps) => {
    return (<PokemonCardContainer data-testid={'pokemon-card'}
        position={pokemon.position}
        color={statusColorMap.get(pokemon.status) as ThemeColorIndex}
        {...props}>
        {children}
        <PokemonImage src={getPokemonImage(pokemon, imageVariant)}
            alt={pokemon.name}
            size={size}
        />
        {
            female && (
                <FemaleImg src={FemaleIcon} alt="Female" />
            )
        }
        {/*{*/}
        {/*    description && <Description size={'xs'}>{description}</Description>*/}
        {/*}*/}
        {
            showId && !!((pokemon as Pokemon).specieId || pokemon.id) && <PokemonId>{(pokemon as Pokemon).specieId || pokemon.id}</PokemonId>
        }
    </PokemonCardContainer>)
};
;
