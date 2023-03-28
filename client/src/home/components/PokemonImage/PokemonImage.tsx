/** @jsxImportSource @emotion/react */
import { mobileMediaQuery } from '@consus/react-ui-v2';
import { css } from '@emotion/react';
import styled from '@emotion/styled';
import { useState } from 'react';
import loadingImg from './defaultPokemon.png';

interface Props {
    src: string;
    alt: string;
}

const size = css`
  height: 85px;
  min-width: 85px;
  max-width: 85px;

  @media (max-width: 320px) {
    height: 120px;
    width: 120px;
    max-width: 120px;
  }
`

const LoadingImage = styled.img`
  display: flex;
  margin: 0 auto;
  filter: brightness(3) grayscale(1);
  ${size};
`

const PokeImage = styled.img<{loaded: boolean}>`
  ${size};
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
