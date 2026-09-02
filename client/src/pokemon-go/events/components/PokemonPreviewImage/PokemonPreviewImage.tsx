import React from 'react';
import { getPokemonImageUrl } from '../../../../home/pokemon.utils';
import { PokemonImage } from '../../../../pokes/components/PokemonImage/PokemonImage';
import styles from './PokemonPreviewImage.module.css';
import {cx} from '../../../../shared/styles/cx';

export interface PokemonPreviewImageProps {
    id: string | number;
    "data-testid"?: string;
}

export const PokemonPreviewImage = ({ id, ...props }: PokemonPreviewImageProps) => {
    return (<div className={cx(styles.container, 'preview-image')} data-testid={"pokemon-preview-image"}
        {...props}>
        <PokemonImage src={getPokemonImageUrl(id)} alt={`pokemon ${id}`} size={45} />
    </div>)
};
