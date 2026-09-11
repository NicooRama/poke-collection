import {Overline, Text} from '@consus/react-ui';
import {EvolutionCondition, Pokemon} from '../../collection.interface';
import {PokemonVariant} from '../../../pokemon-pokeballs/pokemonPokeballs.interface';
import {PokemonPokeballsList} from '../../../pokemon-pokeballs/components/PokemonPokeballsList';
import {GamesList} from '../GamesList/GamesList';
import {EvolutionDetails} from '../../../pokedexs/components/EvolutionDetails/EvolutionDetails';
import {displayPokemon} from '../../../home/pokemon.utils';
import styles from './PokemonDetailsInfo.module.css';

export interface PokemonDetailsInfoProps {
    pokemon: Pokemon;
    variant: PokemonVariant;
    evolutionCondition?: EvolutionCondition;
    /** El bloque de pokeballs, que la grilla puede apagar desde el encabezado. */
    showPokeballs?: boolean;
}

/**
 * El detalle que se ve en la tarjeta grande de una colección.
 *
 * ─── Qué cambió ──────────────────────────────────────────────────────────────
 * · Los rótulos son `Overline` y están en castellano. Eran `Text size="xs"` que
 *   decían "Best pokeballs", "Games" e "Information" — inglés suelto en una
 *   pantalla que está entera en castellano, y sin distinguirse del dato que
 *   rotulaban, porque el dato se muestra en el mismo tamaño.
 * · Los cuatro identificadores dejaron de ser una grilla de cuatro columnas
 *   fija: con "Specie ID" y "Ev. ID" en un teléfono no entraba ninguno.
 */
export const PokemonDetailsInfo = ({pokemon, variant, evolutionCondition, showPokeballs = true}: PokemonDetailsInfoProps) => {
    const formName = pokemon.form || pokemon.forms?.[0]?.name;

    return (
        <div className={styles.container}>
            {showPokeballs && (
                <>
                    <Overline>Mejores pokeballs</Overline>
                    <PokemonPokeballsList pokemon={pokemon} variant={variant} formName={formName}/>
                </>
            )}

            <Overline>Juegos</Overline>
            <GamesList pokemon={pokemon}/>

            <Overline>
                {evolutionCondition?.ancestorPokemonName
                    ? `Evoluciona de ${displayPokemon({name: evolutionCondition.ancestorPokemonName})} al`
                    : 'Evolución'}
            </Overline>
            <div className={styles.evolution}>
                <EvolutionDetails evolutionCondition={evolutionCondition}/>
            </div>

            <Overline>Identificadores</Overline>
            <div className={styles.ids}>
                {[
                    ['ID', pokemon.id],
                    ['Especie', pokemon.specieId],
                    ['Cadena', pokemon.evolutionChainId],
                    ['Gen', pokemon.generation],
                ].map(([label, value]) => (
                    <div className={styles.id} key={label}>
                        <Text size={'xxs'} color={'muted'} textAlign={'center'}>{label}</Text>
                        <Text size={'xs'} textAlign={'center'}>{value}</Text>
                    </div>
                ))}
            </div>
        </div>
    );
};
