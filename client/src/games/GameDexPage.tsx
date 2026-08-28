import {useMemo, useState} from 'react';
import {useHistory, useParams} from 'react-router-dom';
import {
    Container,
    FlexContainer,
    Input,
    ProgressBar,
    Select,
    SkeletonLoader,
    Switch,
    Text,
} from '@consus/react-ui';
import styled from 'styled-components';
import {useGameDex, useGames, useSetCaught} from './game.hooks';
import {GameDexRow} from './components/GameDexRow';
import {GameDexEntry} from './game.interface';

const Content = styled.div`
    display: flex;
    flex-direction: column;
    gap: ${({theme}) => theme.spacing.sm}px;
`;

/**
 * La cabecera queda fija: en un pokedex de 151 a 400 entradas, el progreso y
 * los filtros tienen que seguir a mano mientras se scrollea.
 */
const StickyHeader = styled.div`
    position: sticky;
    top: 0;
    z-index: 2;
    display: flex;
    flex-direction: column;
    gap: ${({theme}) => theme.spacing.xs}px;
    padding: ${({theme}) => theme.spacing.sm}px 0;
    background: ${({theme}) => theme.colors.body};
`;

const Filters = styled(FlexContainer)`
    flex-wrap: wrap;
`;

const List = styled.ul`
    margin: 0;
    padding: 0;
    list-style: none;
    /* Ancho acotado: es una vista de lectura vertical, no una tabla ancha. */
    max-width: 760px;
`;

const Empty = styled.div`
    padding: ${({theme}) => theme.spacing.lg}px 0;
`;

export const GameDexPage = () => {
    const history = useHistory();
    const {version} = useParams<{ version?: string }>();

    const [games, loadingGames] = useGames();
    const [entries, loadingDex] = useGameDex(version);
    const setCaught = useSetCaught(version);

    const [search, setSearch] = useState('');
    const [onlyMissing, setOnlyMissing] = useState(false);

    const gameOptions = useMemo(
        () => games.map((game) => ({value: game.key, label: `${game.name} · ${game.pokedexName}`})),
        [games],
    );
    const selectedGame = gameOptions.find((option) => option.value === version);

    const caughtCount = entries.filter((entry) => entry.caught).length;
    const completed = entries.length ? Math.round((caughtCount / entries.length) * 100) : 0;

    const visible = useMemo(() => {
        const normalized = search.toLowerCase().trim();
        return entries.filter((entry: GameDexEntry) => {
            if (onlyMissing && entry.caught) return false;
            if (!normalized) return true;
            return (
                entry.pokemonName.toLowerCase().includes(normalized) ||
                String(entry.entryNumber).includes(normalized)
            );
        });
    }, [entries, search, onlyMissing]);

    return (
        <Container>
            <Content>
                <Text size={'xlg'} weight={'semiBold'}>Pokédex por juego</Text>
                <Text size={'sm'}>
                    Elegí un juego y andá marcando los pokémon que vas consiguiendo. Cada uno muestra dónde encontrarlo
                    en ese juego, o de qué evoluciona si no aparece en estado salvaje.
                </Text>

                <StickyHeader>
                    <Filters gap={'sm'} alignItems={'center'}>
                        <SkeletonLoader loading={loadingGames} skeleton={<div/>}>
                            <Select
                                items={gameOptions}
                                selected={selectedGame}
                                placeholder={'Elegí un juego...'}
                                onChange={(item: any) => history.push(`/juegos/${item.value}`)}
                                render={(item: any) => <Text size={'sm'}>{item.label}</Text>}
                            />
                        </SkeletonLoader>
                        {version && (
                            <>
                                <Input
                                    placeholder={'Buscar por nombre o número'}
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                                <Switch
                                    checked={onlyMissing}
                                    onChange={(value: boolean) => setOnlyMissing(value)}
                                    checkedText={'Faltantes'}
                                    unCheckedText={'Todos'}
                                />
                            </>
                        )}
                    </Filters>

                    {version && !loadingDex && entries.length > 0 && (
                        <FlexContainer gap={'sm'} alignItems={'center'}>
                            <Text size={'sm'} weight={'semiBold'}>
                                {caughtCount} / {entries.length}
                            </Text>
                            <ProgressBar completed={completed} color={'success'}/>
                        </FlexContainer>
                    )}
                </StickyHeader>

                {!version && (
                    <Empty>
                        <Text size={'md'}>Seleccioná un juego para ver su pokédex.</Text>
                    </Empty>
                )}

                {version && (
                    <SkeletonLoader loading={loadingDex} skeleton={<div/>}>
                        {visible.length === 0 ? (
                            <Empty>
                                <Text size={'md'}>
                                    {onlyMissing && caughtCount === entries.length && entries.length > 0
                                        ? '¡Completaste el pokédex de este juego!'
                                        : 'No hay pokémon que coincidan con la búsqueda.'}
                                </Text>
                            </Empty>
                        ) : (
                            <List>
                                {visible.map((entry) => (
                                    <GameDexRow key={entry.pokemonId} entry={entry} onToggle={setCaught}/>
                                ))}
                            </List>
                        )}
                    </SkeletonLoader>
                )}
            </Content>
        </Container>
    );
};
