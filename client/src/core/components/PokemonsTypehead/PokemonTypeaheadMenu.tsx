import React from 'react';
import {Menu} from 'react-bootstrap-typeahead';
import { Pokemon } from '../../../collections/collection.interface';
import { getPokemonImage } from '../../../pokes/pokemon.utils';
import { Text } from '@consus/react-ui';
import { formatName } from '../../../pokes/pokemon.utils';
import { PokemonImage } from '../../../pokes/components/PokemonImage/PokemonImage';
import styles from './PokemonTypeaheadMenu.module.css';

export interface PokemonTypeaheadMenuProps {
    results: Pokemon[];
    onClick: (pokemon: Pokemon) => void;
    [key: string]: any;
}

export const PokemonTypeaheadMenu: React.FC<PokemonTypeaheadMenuProps> = ({
    results,
    onClick,
    ...props
}) => {
    return (
        <div className={styles.menuContainer}>
            <Menu {...props}>
                {results.map((pokemon: any) => {
                    return <PokemonTypeaheadListItem key={pokemon.id} pokemon={pokemon} onClick={() => onClick(pokemon)} />
                })}
            </Menu>
        </div>

    );
};

const PokemonTypeaheadListItem = ({ pokemon, onClick }: any) => {
    return (
        <div className={styles.pokemonTypeaheadItemContainer} onClick={onClick}>
            <PokemonImage
                src={getPokemonImage(pokemon, 'normal')}
                alt={pokemon.name}
                size={'small'}
            />
            <Text size={'sm'}>{formatName(pokemon.name)}</Text>
        </div>
    );
}
