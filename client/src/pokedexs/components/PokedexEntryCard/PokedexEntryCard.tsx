import React from 'react';
import { PokemonEntry } from '../../pokedex.interface';
import { PokemonCardContainer } from '../../../pokes/components/PokemonCard/PokemonCardContainer';
import { Text } from '@consus/react-ui';
import { formatName, getPokemonImage } from '../../../pokes/pokemon.utils';
import { PokemonId } from '../../../pokes/components/PokemonCard/PokemonIdText';
import { PokemonImage } from '../../../pokes/components/PokemonImage/PokemonImage';
import { EvolutionCondition } from '../../../collections/collection.interface';
import { EvolutionDetails } from '../EvolutionDetails/EvolutionDetails';
import styles from './PokedexEntryCard.module.css';
import {cx} from '../../../shared/styles/cx';

export interface PokedexEntryCardProps {
    pokemon: PokemonEntry;
    evolutionCondition: EvolutionCondition;
    variant?: 'normal' | 'shiny';
    "data-testid"?: string;
}

export const PokedexEntryCard = ({ pokemon, variant = 'normal', evolutionCondition, ...props }: PokedexEntryCardProps) => {
    return (<PokemonCardContainer data-testid={"pokedex-entry-card"}
        position={'unique'}
        withMarginsFix={true}
        {...props} className={cx(styles.styledPokemonCardContainer, (props as {className?: string}).className)}>
        <div className={styles.pokemonHeader}>
            <Text className={styles.pokemonEntryNumber} size={'xs'} weight={'semiBold'}>{pokemon.entryNumber}</Text>
            <PokemonImage src={getPokemonImage(pokemon, variant)}
                alt={pokemon.name} />
            <PokemonId>{pokemon.specieId || pokemon.id}</PokemonId>
            <Text className={styles.pokemonName} size={'sm'}>{formatName(pokemon.name)}</Text>
            <EvolutionDetails evolutionCondition={evolutionCondition} />
        </div>
    </PokemonCardContainer>)
};
