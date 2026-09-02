import { useNavigate } from 'react-router-dom';
import { useQueryParams } from '../../../core/router.hooks';
import { queryParamsObjectToString } from '../../../utils/router.utils';
import { gameToIcon, GameKey } from '../../../pokedexs/pokedex.utils';
import { Text } from '@consus/react-ui';
import styles from './GameFilter.module.css';

const games: { key: GameKey; label: string }[] = [
    { key: 'za', label: 'Z-A' },
    { key: 'za-dlc', label: 'Z-A DLC' },
    { key: 'scarlet-violet', label: 'Scarlet/Violet' },
    { key: 'arceus', label: 'Arceus' },
    { key: 'sword-shield', label: 'Sword/Shield' },
    { key: 'letsgo', label: "Let's Go" },
];

export const GameFilter = () => {
    const queryParams = useQueryParams();
    const navigate = useNavigate();
    const selectedGames = queryParams.game ? (queryParams.game as string).split('|') : [];

    const handleGameChange = (gameKey: string) => {
        const updatedQueryParams = { ...queryParams };
        const isSelected = selectedGames.includes(gameKey);
        const newGames = isSelected
            ? selectedGames.filter((g) => g !== gameKey)
            : [...selectedGames, gameKey];

        if (newGames.length === 0) {
            delete updatedQueryParams.game;
        } else {
            updatedQueryParams.game = newGames.join('|');
        }
        navigate({
            search: queryParamsObjectToString(updatedQueryParams),
        }, {replace: true});
    };

    return (
        <div className={styles.gamesGrid}>
            {games.map((game) => (
                <button className={styles.gameOption}
                    key={game.key}
                    data-selected={selectedGames.includes(game.key) || undefined}
                    onClick={() => handleGameChange(game.key)}
                >
                    <img className={styles.gameIcon} src={gameToIcon(game.key)} alt={game.label} />
                    <Text size="xs" textAlign="center">{game.label}</Text>
                </button>
            ))}
        </div>
    );
};
