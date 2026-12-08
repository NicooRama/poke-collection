import {GoPokemon} from '../goCollection.interface';
import {displayName} from '../goCollection.slots';
import styles from './GoPokemonCard.module.css';

export interface GoProgress {
    owned: number;
    transfer: number;
    total: number;
}

interface GoPokemonCardProps {
    pokemon: GoPokemon;
    progress: GoProgress;
    onOpen: () => void;
}

/** La tarjeta de la vista "Todas": el pokémon y cuántas casillas lleva. */
export const GoPokemonCard = ({pokemon, progress, onOpen}: GoPokemonCardProps) => {
    const {owned, transfer, total} = progress;
    const complete = total > 0 && owned === total;
    return (
        <button type={'button'}
                className={styles.card}
                data-complete={complete}
                data-started={owned + transfer > 0}
                onClick={onOpen}
                aria-label={`${displayName(pokemon)}: ${owned} de ${total}${transfer ? `, ${transfer} en camino` : ''}`}>
            <span className={styles.number}>#{String(pokemon.dexNr).padStart(4, '0')}</span>
            {pokemon.image && <img src={pokemon.image} alt={''} loading={'lazy'} className={styles.sprite}/>}
            <span className={styles.name}>{displayName(pokemon)}</span>
            <span className={styles.bar} aria-hidden>
                <span className={styles.owned} style={{width: `${(owned / Math.max(total, 1)) * 100}%`}}/>
                <span className={styles.transfer} style={{width: `${(transfer / Math.max(total, 1)) * 100}%`}}/>
            </span>
            <span className={styles.count}>
                {owned}/{total}
                {transfer > 0 && <span className={styles.transferCount}> · {transfer} en camino</span>}
            </span>
        </button>
    );
};
