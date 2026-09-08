import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {faQuestion} from '@fortawesome/free-solid-svg-icons';
import {Text} from '@consus/react-ui';
import {gameToIcon, pokedexEntriesToGames} from '../../../pokedexs/pokedex.utils';
import {Pokemon} from '../../collection.interface';
import styles from './GamesList.module.css';

/**
 * En qué juegos aparece el pokémon y con qué número en cada uno.
 *
 * El `map` de los juegos no tenía `key`, así que React se quejaba y reordenaba
 * mal al cambiar de pokémon.
 */
export const GamesList = ({pokemon}: {pokemon: Pokemon}) => {
    const games = pokedexEntriesToGames(pokemon.pokedexNumbers || []).reverse();

    if (games.length === 0) {
        return (
            <div className={styles.games} title={'Sin juegos asociados'}>
                <FontAwesomeIcon icon={faQuestion}/>
            </div>
        );
    }

    return (
        <div className={styles.games}>
            {games.map((game) => (
                <div className={styles.item} key={`${game.game}-${game.entryNumber}`}>
                    <img className={styles.icon} src={gameToIcon(game.game)} alt={game.game}/>
                    <Text size={'xs'} textAlign={'center'}>{game.entryNumber}</Text>
                </div>
            ))}
        </div>
    );
};
