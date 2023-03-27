/** @jsxImportSource @emotion/react */
import styled from '@emotion/styled';
import { useState } from 'react';
import loadingImg from './defaultPokemon.png';

interface Props {
    src: string;
    alt: string;
}

const LoadingImage = styled.img`
  display: flex;
  margin: 0 auto;
  filter: brightness(3) grayscale(1);
  height: 85px;
  min-width: 85px;
  max-width: 85px;
`

const PokeImage = styled.img<{loaded: boolean}>`
  height: 85px;
  min-width: 85px;
  max-width: 85px;
  display: ${({loaded}) => loaded ? 'flex' : 'none'};
  margin: 0 auto;
`

export const PokemonImage = ({src, alt}: Props) => {
    const [loaded, setLoaded] = useState(false);

    const handleImageLoad = () => {
        setLoaded(true);
    };

    return (<>
        {!loaded && <LoadingImage src={loadingImg} alt="Cargando pokemon..." />}
        <PokeImage
            src={src}
            alt={alt}
            onLoad={handleImageLoad}
            loaded={loaded}
        />
    </>)
};
