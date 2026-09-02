import {CSSProperties, useState} from 'react';
import {cx} from '../../../shared/styles/cx';
import loadingImg from './defaultPokemon.png';
import styles from './PokemonImage.module.css';

type Size = 'small' | 'medium';

interface Props {
    src: string | undefined;
    alt: string;
    size?: Size | number;
    className?: string;
}

const sizeVar = (size: Size | number): CSSProperties => ({
    ['--size' as string]: typeof size === 'number' ? `${size}px` : size === 'medium' ? '85px' : '60px',
});

export const PokemonImage = ({src, alt, size = 'medium', className, ...props}: Props) => {
    const [loaded, setLoaded] = useState(false);

    const handleImageLoad = () => {
        setLoaded(true);
    };

    return (<>
        {!loaded && <img className={cx(styles.image, styles.loading, className)}
                         style={sizeVar(size)}
                         src={loadingImg}
                         alt="Cargando pokemon..."
                         {...props}/>}
        <img
            className={cx(styles.image, loaded ? styles.loaded : styles.hidden, className)}
            style={sizeVar(size)}
            src={src}
            alt={alt}
            onLoad={handleImageLoad}
            {...props}
        />
    </>)
};
