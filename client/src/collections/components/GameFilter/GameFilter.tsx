import styled from 'styled-components';
import { useHistory } from 'react-router-dom';
import { useQueryParams } from '../../../core/router.hooks';
import { queryParamsObjectToString } from '../../../utils/router.utils';
import { gameToIcon, GameKey } from '../../../pokedexs/pokedex.utils';
import { Text } from '@consus/react-ui';

const games: { key: GameKey; label: string }[] = [
    { key: 'za', label: 'Z-A' },
    { key: 'za-dlc', label: 'Z-A DLC' },
    { key: 'scarlet-violet', label: 'Scarlet/Violet' },
    { key: 'arceus', label: 'Arceus' },
    { key: 'sword-shield', label: 'Sword/Shield' },
    { key: 'letsgo', label: "Let's Go" },
];

const GameOption = styled.button<{ selected: boolean }>`
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    padding: 8px;
    border: 2px solid ${({ selected, theme }) => selected ? theme.colors.primary : theme.colors.gray.darkest};
    border-radius: ${({ theme }) => theme.borderRadius}px;
    background: ${({ selected, theme }) => selected ? theme.colors.primary + '20' : 'transparent'};
    cursor: pointer;
    min-width: 70px;

    &:hover {
        border-color: ${({ theme }) => theme.colors.primary};
    }
`;

const GameIcon = styled.img`
    width: 30px;
    height: 30px;
`;

const GamesGrid = styled.div`
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(80px, 1fr));
    gap: 8px;
`;

export const GameFilter = () => {
    const queryParams = useQueryParams();
    const history = useHistory();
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
        history.replace({
            search: queryParamsObjectToString(updatedQueryParams),
        });
    };

    return (
        <GamesGrid>
            {games.map((game) => (
                <GameOption
                    key={game.key}
                    selected={selectedGames.includes(game.key)}
                    onClick={() => handleGameChange(game.key)}
                >
                    <GameIcon src={gameToIcon(game.key)} alt={game.label} />
                    <Text size="xs" textAlign="center">{game.label}</Text>
                </GameOption>
            ))}
        </GamesGrid>
    );
};
