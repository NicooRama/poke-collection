import React from 'react';
import { getPokemonImageUrl } from '../../../../home/pokemon.utils';
import { PokemonImage } from '../../../../pokes/components/PokemonImage/PokemonImage';
import styled from 'styled-components';

const Container = styled.div`
    border: 1px solid ${({ theme }: any) => theme.colors.gray.dark};
    border-radius: 100%;
    padding: ${({ theme }: any) => theme.spacing.xxs}px;
    background-color: white;
`

export interface PokemonPreviewImageProps {
    id: string | number;
    "data-testid"?: string;
}

export const PokemonPreviewImage = ({ id, ...props }: PokemonPreviewImageProps) => {
    return (<Container data-testid={"pokemon-preview-image"}
        className='preview-image'
        {...props}>
        <PokemonImage src={getPokemonImageUrl(id)} alt={`pokemon ${id}`} size={45} />
    </Container>)
};
