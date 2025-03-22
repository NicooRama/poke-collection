import React from 'react';
import { Menu, MenuItem } from 'react-bootstrap-typeahead';
import { Pokemon } from '../../../collections/collection.interface';
import { getPokemonImage } from '../../../pokes/pokemon.utils';
import styled from 'styled-components';
import { Text } from '@consus/react-ui';
import { formatName } from '../../../pokes/pokemon.utils';
import { PokemonImage } from '../../../pokes/components/PokemonImage/PokemonImage';

const PokemonTypeaheadItemContainer = styled.div`
    display: grid;
    grid-template-columns: auto 1fr;
    gap: ${({ theme }: any) => theme.spacing.sm}px;
    padding: ${({ theme }: any) => theme.spacing.xs}px;
    align-items: center;

    &:hover {
        background-color: ${({ theme }: any) => theme.colors.primary.lighten};
    }
`;

const MenuContainer = styled.div`
    div.rbt-menu {
        display: grid !important;
        grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
        gap: ${({ theme }: any) => theme.spacing.sm}px;
    }
`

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
        <MenuContainer>
            <Menu {...props}>
                {results.map((pokemon: any) => {
                    return <PokemonTypeaheadListItem key={pokemon.id} pokemon={pokemon} onClick={() => onClick(pokemon)} />
                })}
            </Menu>
        </MenuContainer>

    );
};

const PokemonTypeaheadCardItem = ({ pokemon, onClick }: any) => {
    return (
        <PokemonTypeaheadItemContainer onClick={onClick}>
            <PokemonImage
                src={getPokemonImage(pokemon, 'normal')}
                alt={pokemon.name}
                size={'small'}
            />
            <Text size={'sm'}>{formatName(pokemon.name)}</Text>
        </PokemonTypeaheadItemContainer>
    );
}

const PokemonTypeaheadListItem = ({ pokemon, onClick }: any) => {
    return (
        <PokemonTypeaheadItemContainer onClick={onClick}>
            <PokemonImage
                src={getPokemonImage(pokemon, 'normal')}
                alt={pokemon.name}
                size={'small'}
            />
            <Text size={'sm'}>{formatName(pokemon.name)}</Text>
        </PokemonTypeaheadItemContainer>
    );
}
