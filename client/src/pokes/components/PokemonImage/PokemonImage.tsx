
import { mobileMediaQuery } from '@consus/react-ui';
import { css } from 'styled-components';
import styled from 'styled-components';
import { useState } from 'react';
import loadingImg from './defaultPokemon.png';

type Size = 'small' | 'medium';

interface Props {
    src: string;
    alt: string;
    size?: Size | number;
}

const sizeCss = (size: Size | number) =>{
    const sizePx = typeof size === 'number' ? `${size}px` : size === 'medium' ? '85px' : '60px';

    return  css`
        height: ${sizePx};
        min-width: ${sizePx};
        max-width: ${sizePx};

        @media (max-width: 320px) {
            height: 120px;
            width: 120px;
            max-width: 120px;
        }
    `
}

const LoadingImage = styled.img<{size: Size | number}>`
  display: flex;
  margin: 0 auto;
  filter: brightness(3) grayscale(1);
  ${({size}) => sizeCss(size)};
`

const PokeImage = styled.img<{size : Size | number,loaded: boolean}>`
  ${({size}) => sizeCss(size)};
  display: ${({loaded}) => loaded ? 'flex' : 'none'};
  margin: 0 auto;
`

export const PokemonImage = ({src, alt, size = 'medium', ...props}: Props) => {
    const [loaded, setLoaded] = useState(false);

    const handleImageLoad = () => {
        setLoaded(true);
    };

    return (<>
        {!loaded && <LoadingImage src={loadingImg} size={size} alt="Cargando pokemon..." {...props}/>}
        <PokeImage
            src={src}
            alt={alt}
            size={size}
            onLoad={handleImageLoad}
            loaded={loaded}
            {...props}
        />
    </>)
};
