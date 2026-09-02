import React from 'react';
import {PokemonFigure} from '../../../groups/group.interface';

import { Pokemon } from "../../../collections/collection.interface";
import { PokemonImage } from "../PokemonImage/PokemonImage";
import { getPokemonImage } from "../../pokemon.utils";
import { PokemonId } from "./PokemonIdText";
import { PokemonCardContainer } from "./PokemonCardContainer";
import FemaleIcon from '../../../../public/assets/go/variants/female.png';

import styles from './PokemonCard.module.css';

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
        status={pokemon.status}
        {...props}>
        {children}
        <PokemonImage src={getPokemonImage(pokemon, imageVariant)}
            alt={pokemon.name}
            size={size}
        />
        {
            female && (
                <img className={styles.femaleImg} src={FemaleIcon} alt="Female" />
            )
        }
        {/*{*/}
        {/*    description && <Text className={styles.description} size={'xs'}>{description}</Text>*/}
        {/*}*/}
        {
            showId && !!((pokemon as Pokemon).specieId || pokemon.id) && <PokemonId>{(pokemon as Pokemon).specieId || pokemon.id}</PokemonId>
        }
    </PokemonCardContainer>)
};
