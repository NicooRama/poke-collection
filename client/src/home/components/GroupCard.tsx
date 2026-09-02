import {Card, IconButton, Text} from "@consus/react-ui";
import {faInfo, faPlus} from "@fortawesome/free-solid-svg-icons";
import {Group, PokemonFigure, Status} from "../../groups/group.interface";
import {displayPokemon, hasProviders} from "../pokemon.utils";
import {FigureTile} from "./FigureTile";
import styles from "./GroupCard.module.css";

interface Props {
    group: Group;
    onFigureOpen: (pokemon: PokemonFigure, group: Group) => void;
    onGroupOpen: (group: Group) => void;
    onStatusChange: (pokemon: PokemonFigure, status: Status, group: Group) => void;
    onFigureRightClick: (pokemon: PokemonFigure, group: Group) => void;
}

export const GroupCard = ({group, onFigureOpen, onGroupOpen, onStatusChange, onFigureRightClick}: Props) => {
    const first = group.pokemons[0];

    return (<Card className={styles.container}>
        <div className={styles.header}>
            <Text className={styles.familyName} size={'sm'} weight={'semiBold'}>
                {first && displayPokemon(first as PokemonFigure)}
            </Text>
            <IconButton icon={hasProviders(group) ? faInfo : faPlus}
                        className={styles.headerButton}
                        intent={'neutral'}
                        circle
                        mini
                        variant={'outline'}
                        type={'button'}
                        title={'Proveedores del grupo'}
                        onClick={() => onGroupOpen(group)}/>
        </div>
        <div className={styles.figures}>
            {
                group.pokemons.map((pokemon) => (
                    <FigureTile key={pokemon.name}
                                pokemon={pokemon as PokemonFigure}
                                onOpen={() => onFigureOpen(pokemon as PokemonFigure, group)}
                                onStatusChange={(status) => onStatusChange(pokemon as PokemonFigure, status, group)}
                                onRightClick={() => onFigureRightClick(pokemon as PokemonFigure, group)}/>
                ))
            }
        </div>
    </Card>)
};
