import styled from "styled-components"
import { FlexContainer, GridContainer } from "@consus/react-ui";
import { pokedexEntriesToGames } from "../../../pokedexs/pokedex.utils";
import { gameToIcon } from "../../../pokedexs/pokedex.utils";
import { Pokemon } from "../../collection.interface";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faQuestion } from "@fortawesome/free-solid-svg-icons";
import { Text } from "@consus/react-ui";

const GameImage = styled.img`
    width: 25px;
    height: 25px;
`

const GameItem = styled(FlexContainer)`
    width: 40px;
    align-items: center;
    justify-content: center;
`

const GamesContainer = styled(FlexContainer)`
    align-items: center;
    justify-content: center;
    flex-wrap: wrap;
    min-height: 30px;
    border: 1px solid ${({ theme }: any) => theme.colors.gray.darkest};
    border-radius: ${({ theme }: any) => theme.spacing.xxs}px;
    padding: ${({ theme }: any) => theme.spacing.xs}px;
    min-width: 30px;

    width: fit-content;
    margin: 0 auto;

    column-gap: ${({ theme }: any) => theme.spacing.xs}px;
    row-gap: ${({ theme }: any) => theme.spacing.xs}px;
`

export const GamesList = ({ pokemon }: { pokemon: Pokemon }) => {
    console.log(pokemon.pokedexNumbers)
    const games = pokedexEntriesToGames(pokemon.pokedexNumbers || []).reverse();

    if(games.length === 0) return <GamesContainer direction='row' gap='xs'>
        <FontAwesomeIcon icon={faQuestion} />
    </GamesContainer>;

    return (
        <GamesContainer>
            {/** number <= 493 and region === original => bdsp game **/}
            {/** change pokemon.pokedexNumber to pokemon, to find games **/}
            {
                games.map((game) => {
                    return <GameItem direction='column' gap='xs'>
                        <GameImage src={gameToIcon(game.game)} alt={game.game} />
                        <Text size='xs' textAlign='center'>{game.entryNumber}</Text>
                    </GameItem>
                })
            }
        </GamesContainer>
    )
}