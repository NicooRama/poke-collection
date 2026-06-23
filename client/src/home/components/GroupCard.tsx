import styled from "styled-components";
import {Card, IconButton, Text} from "@consus/react-ui";
import {faInfo, faPlus} from "@fortawesome/free-solid-svg-icons";
import {Group, PokemonFigure, Status} from "../../groups/group.interface";
import {displayPokemon, hasProviders} from "../pokemon.utils";
import {FigureTile} from "./FigureTile";

const Container = styled(Card)`
  display: flex;
  flex-direction: column;
  gap: ${({theme}: any) => theme.spacing.sm}px;
  padding: ${({theme}: any) => theme.spacing.sm}px;
  height: 100%;
  transition: box-shadow 0.15s ease;
    box-sizing: border-box;

  &:hover {
    box-shadow: ${({theme}: any) => theme.boxShadow};
  }
`

const Header = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({theme}: any) => theme.spacing.xs}px;
`

const FamilyName = styled(Text)`
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`

const HeaderButton = styled(IconButton as any)`
  flex-shrink: 0;

  &.mini {
    padding: 4px 4.75px;
  }
`

const Figures = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  justify-content: center;
  gap: ${({theme}: any) => theme.spacing.sm}px;
`

interface Props {
    group: Group;
    onFigureOpen: (pokemon: PokemonFigure, group: Group) => void;
    onGroupOpen: (group: Group) => void;
    onStatusChange: (pokemon: PokemonFigure, status: Status, group: Group) => void;
    onFigureRightClick: (pokemon: PokemonFigure, group: Group) => void;
}

export const GroupCard = ({group, onFigureOpen, onGroupOpen, onStatusChange, onFigureRightClick}: Props) => {
    const first = group.pokemons[0];

    return (<Container>
        <Header>
            <FamilyName size={'sm'} weight={'semiBold'}>{first && displayPokemon(first as PokemonFigure)}</FamilyName>
            <HeaderButton icon={hasProviders(group) ? faInfo : faPlus}
                          color={'gray.darkest'}
                          circle
                          mini
                          variant={'secondary'}
                          type={'button'}
                          title={'Proveedores del grupo'}
                          onClick={() => onGroupOpen(group)}/>
        </Header>
        <Figures>
            {
                group.pokemons.map((pokemon) => (
                    <FigureTile key={pokemon.name}
                                pokemon={pokemon as PokemonFigure}
                                onOpen={() => onFigureOpen(pokemon as PokemonFigure, group)}
                                onStatusChange={(status) => onStatusChange(pokemon as PokemonFigure, status, group)}
                                onRightClick={() => onFigureRightClick(pokemon as PokemonFigure, group)}/>
                ))
            }
        </Figures>
    </Container>)
};
