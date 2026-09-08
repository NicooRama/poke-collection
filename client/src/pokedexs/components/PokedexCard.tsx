import {Badge, Card, Heading, Text} from '@consus/react-ui';
import {Link} from 'react-router-dom';
import {StrUtils} from '@consus/js-utils';
import {Pokedex} from '../pokedex.interface';
import {gameToIcon, pokedexToGame} from '../pokedex.utils';
import styles from './PokedexCard.module.css';

interface Props {
    pokedex: Pokedex;
}

/** La región sí viene en slug de la PokeAPI: `original-johto`, `isle-of-armor`. */
const display = (name: string) => StrUtils.firstCapitalize(name.replace(/-/g, ' '));

/**
 * Una pokédex del listado.
 *
 * ─── Por qué es un enlace y no una `Card` con `onClick` ──────────────────────
 * Era un `<div>` que navegaba por `history.push`: no se podía abrir en otra
 * pestaña, no la veía el buscador y no la alcanzaba el teclado. El enlace se
 * estira sobre la tarjeta con un pseudo-elemento, así que el área clickeable
 * sigue siendo la tarjeta entera.
 */
export const PokedexCard = ({pokedex}: Props) => {
    /* Se resuelve por `key`, el slug de la PokeAPI, y no por `name`: el servidor
       ya devuelve `name` como nombre para mostrar ("Original Johto"), así que
       buscarlo en la tabla de juegos —que está en slugs— nunca acertaba. */
    const game = pokedexToGame[pokedex.key ?? pokedex.name];

    return (
        <Card as={'article'} interactive={true} className={styles.card}>
            <div className={styles.head}>
                <Heading level={2} size={'sm'} lines={2}>
                    {/* `name` ya viene listo para mostrar; reformatearlo acá
                        rompía la capitalización ("Original Johto" → "Original johto"). */}
                    <Link className={styles.link} to={`/pokedexes/${pokedex.id}`}>{pokedex.name}</Link>
                </Heading>
                {/* El icono del juego al que pertenece: es lo que hace reconocible
                    una pokédex de un vistazo entre veinte con nombres parecidos. */}
                {!!game && <img className={styles.gameIcon} src={gameToIcon(game)} alt={''}/>}
            </div>

            {/* El número de entradas era un `Text` suelto: "151" sin decir de qué. */}
            {!!pokedex.entriesNumber && (
                <Text size={'sm'} color={'muted'}>
                    {pokedex.entriesNumber} {pokedex.entriesNumber === 1 ? 'entrada' : 'entradas'}
                </Text>
            )}

            {!!pokedex.region && (
                <div className={styles.foot}>
                    <Badge intent={'neutral'} variant={'soft'} size={'sm'}>{display(pokedex.region)}</Badge>
                </div>
            )}
        </Card>
    );
};
