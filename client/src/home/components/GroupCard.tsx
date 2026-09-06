import {Card, Text} from '@consus/react-ui';
import {Group, PokemonFigure, Status} from '../../groups/group.interface';
import {displayPokemon} from '../pokemon.utils';
import {FigureTile} from './FigureTile';
import styles from './GroupCard.module.css';

interface Props {
    group: Group;
    onFigureOpen: (pokemon: PokemonFigure, group: Group) => void;
    onStatusChange: (pokemon: PokemonFigure, status: Status, group: Group) => void;
    onFigureRightClick: (pokemon: PokemonFigure, group: Group) => void;
}

/** Una familia evolutiva, con una miniatura por figura. */
export const GroupCard = ({group, onFigureOpen, onStatusChange, onFigureRightClick}: Props) => {
    const first = group.pokemons[0];

    return (
        <Card className={styles.container}>
            <div className={styles.header}>
                <Text className={styles.familyName} size={'sm'} weight={'semiBold'}>
                    {first && displayPokemon(first as PokemonFigure)}
                </Text>
            </div>
            <div className={styles.figures}>
                {group.pokemons.map((pokemon) => (
                    <FigureTile key={pokemon.name}
                                pokemon={pokemon as PokemonFigure}
                                onOpen={() => onFigureOpen(pokemon as PokemonFigure, group)}
                                onStatusChange={(status) => onStatusChange(pokemon as PokemonFigure, status, group)}
                                onRightClick={() => onFigureRightClick(pokemon as PokemonFigure, group)}/>
                ))}
            </div>
        </Card>
    );
};
