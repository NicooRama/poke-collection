import {FlexContainer} from "../../../lib/@consus/react-ui/legacy";
import { pokedexEntriesToGames } from "../../../pokedexs/pokedex.utils";
import { gameToIcon } from "../../../pokedexs/pokedex.utils";
import { Pokemon } from "../../collection.interface";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faQuestion } from "@fortawesome/free-solid-svg-icons";
import { Text } from "@consus/react-ui";
import styles from './GamesList.module.css';

export const GamesList = ({ pokemon }: { pokemon: Pokemon }) => {
    const games = pokedexEntriesToGames(pokemon.pokedexNumbers || []).reverse();
    if(games.length === 0) return <FlexContainer className={styles.gamesContainer} direction='row' gap='sm'>
        <FontAwesomeIcon icon={faQuestion} />
    </FlexContainer>;

    return (
        <FlexContainer className={styles.gamesContainer}>
            {/** number <= 493 and region === original => bdsp game **/}
            {/** change pokemon.pokedexNumber to pokemon, to find games **/}
            {
                games.map((game) => {
                    return <FlexContainer className={styles.gameItem} direction='column' gap='sm'>
                        <img className={styles.gameImage} src={gameToIcon(game.game)} alt={game.game} />
                        <Text size='xs' textAlign='center'>{game.entryNumber}</Text>
                    </FlexContainer>
                })
            }
        </FlexContainer>
    )
}