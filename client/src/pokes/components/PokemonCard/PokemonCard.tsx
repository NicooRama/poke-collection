import React from 'react';
import {css} from "styled-components";
import styled from "styled-components";
import {PokemonFigure, Position} from "../../../groups/group.interface";
import {getIn} from "formik";
import {ThemeColorIndex, Text} from "@consus/react-ui";
import {Pokemon} from "../../../collections/collection.interface";
import {statusColorMap} from "../../../home/pokemon.utils";
import {PokemonImage} from "../PokemonImage/PokemonImage";
import {getPokemonImage} from "../../pokemon.utils";
import {PokemonId} from "./PokemonIdText";
import {PokemonCardContainer} from "./PokemonCardContainer";


export interface PokemonCardProps {
    pokemon: PokemonFigure | Pokemon;
    imageVariant?: 'normal' | 'shiny'
    children?: any;
    "data-testid"?: string;
    [props: string]: any;
}

export const PokemonCard = ({children, pokemon, variants, imageVariant = 'normal', ...props}:PokemonCardProps) => {
    return (<PokemonCardContainer data-testid={'pokemon-card'}
                       position={pokemon.position}
                       color={statusColorMap.get(pokemon.status) as ThemeColorIndex}
                       {...props}>
        {children}
        <PokemonImage src={getPokemonImage(pokemon, imageVariant)}
                      alt={pokemon.name}/>
        {
            !!((pokemon as Pokemon).specieId || pokemon.id) && <PokemonId>{(pokemon as Pokemon).specieId || pokemon.id}</PokemonId>
        }
    </PokemonCardContainer>)
};
;
