import {ComponentPropsWithoutRef, ReactNode} from 'react';
import {Card, CardProps, Text} from '@consus/react-ui';
import {Pokemon, PokemonVariant} from '../../collections/collection.interface';
import {displayPokemon} from '../../home/pokemon.utils';
import {getPokemonImage} from '../../pokes/pokemon.utils';
import {PokemonImage} from '../../pokes/components/PokemonImage/PokemonImage';
import {PokemonPokeballsList} from './PokemonPokeballsList';
import styles from './PokemonPickerCard.module.css';

interface Props {
    pokemon: Pokemon;
    variant: PokemonVariant;
    active?: boolean;
    /**
     * Sin handler la tarjeta es sólo lectura: cuando no hay panel de edición al
     * lado —quien mira no es admin— no hay nada que elegir, y un botón que no
     * hace nada al tocarlo se lee como algo roto.
     */
    onSelect?: () => void;
}

/*
 * `CardProps` extiende las props de un `div`, así que con `as="button"` el tipo
 * no acepta `type`. Sin `type="button"` un botón dentro de un formulario envía
 * el formulario, que es exactamente lo contrario de lo que hace éste.
 */
const CardButton = Card as unknown as (
    props: Omit<CardProps, 'as'> & ComponentPropsWithoutRef<'button'> & {as: 'button'},
) => JSX.Element;

/**
 * Un pokémon de la grilla, para elegir cuál configurar.
 *
 * ─── Por qué es un `<button>` y no una `Card` con `onClick` ──────────────────
 * Era un `div` clickeable: no lo alcanzaba el teclado y un lector no lo
 * anunciaba como algo que se pueda activar. No es un enlace —no navega, elige
 * qué se edita en el panel de al lado— así que el elemento correcto es un botón.
 *
 * ─── Los tres números de las esquinas ────────────────────────────────────────
 * Eran tres cifras sueltas sin decir qué eran: el número nacional, la generación
 * y el id de la cadena evolutiva. El tercero está porque el buscador acepta un
 * id de cadena para traer la familia entera, así que hay que poder leerlo en
 * algún lado. Ahora los tres llevan prefijo y `title`.
 */
export const PokemonPickerCard = ({pokemon, variant, active = false, onSelect}: Props) => {
    const content: ReactNode = (
        <>
            <span className={styles.corner} data-corner={'id'} title={'Número nacional'}>
                <Text size={'xxs'} color={'muted'}>#{pokemon.id}</Text>
            </span>
            <span className={styles.corner} data-corner={'gen'} title={`Generación ${pokemon.generation}`}>
                <Text size={'xxs'} color={'muted'}>G{pokemon.generation}</Text>
            </span>

            <Text size={'xs'} textAlign={'center'} className={styles.name}>{displayPokemon(pokemon)}</Text>

            <PokemonImage src={getPokemonImage(pokemon, variant)} alt={pokemon.name}/>

            <PokemonPokeballsList pokemon={pokemon} variant={variant} withBorder={false}/>

            {!!pokemon.evolutionChainId && (
                <span className={styles.corner} data-corner={'chain'} title={'Cadena evolutiva (se puede buscar por este número)'}>
                    <Text size={'xxs'} color={'muted'}>Fam {pokemon.evolutionChainId}</Text>
                </span>
            )}
        </>
    );

    if (!onSelect) {
        return <Card className={styles.card} data-static={true}>{content}</Card>;
    }

    return (
        <CardButton as={'button'}
                    type={'button'}
                    interactive={true}
                    onClick={onSelect}
                    data-active={active || undefined}
                    aria-pressed={active}
                    className={styles.card}>
            {content}
        </CardButton>
    );
};
