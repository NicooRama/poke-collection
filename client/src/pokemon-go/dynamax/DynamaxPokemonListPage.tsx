import { Container, GridContainer, NewEntityCard, SkeletonLoader, Text, Input } from '@consus/react-ui';
import { DynamaxPokemon } from './dynamaxPokemon.interface';
import { useDynamaxPokemons, useRemoveDynamaxPokemon } from './dynamaxPokemon.hooks';
import { DynamaxPokemonCard } from './components/DynamaxPokemonCard';
import { history } from '../../shared/history';
import { useAllPokemons } from '../../pokes/pokemon.hooks';
import styled from 'styled-components';
import { useState } from 'react';

const Content = styled.div`
    display: flex;
    flex-direction: column;
    gap: ${({ theme }) => theme.spacing.sm}px;
`

const StyledNewEntityCard = styled(NewEntityCard)`
    height: 100%;
    box-sizing: border-box;
    display: flex;
    justify-content: center;
    align-items: center;
`

export const DynamaxPokemonListPage = () => {
    const [dynamaxPokemons, loading] = useDynamaxPokemons();
    const [pokemons, loadingPokemons] = useAllPokemons();
    const [removeDynamaxPokemon] = useRemoveDynamaxPokemon();
    const [search, setSearch] = useState('');

    const filteredDynamaxPokemons = dynamaxPokemons.filter((pokemon: DynamaxPokemon) => pokemon.name.toLowerCase().includes(search.toLowerCase()));

    return (
        <Container>
            <Content>
                <Text size={'xlg'} weight={'semiBold'}>Pokémon Dynamax</Text>
                <Input
                    placeholder={'Buscar Pokémon'}
                    onChange={(e) => setSearch(e.target.value)}
                    value={search}
                />
                <GridContainer columns={4}>
                    <SkeletonLoader loading={loading} skeleton={<div/>}>
                    {filteredDynamaxPokemons.map((pokemon: DynamaxPokemon) => (
                        <DynamaxPokemonCard
                            key={pokemon._id}
                            dynamaxPokemon={pokemon}
                            pokemon={pokemons.find(p => String(p.id) === String(pokemon.id))}
                            editUrl={`/go/dynamax/${pokemon._id}/editar`}
                            onRemove={removeDynamaxPokemon}
                        />
                    ))}
                    </SkeletonLoader>
                    <StyledNewEntityCard description={'Agregar Pokémon Dynamax'} onClick={() => history.push(`/go/dynamax/nuevo`)} />
                </GridContainer>
            </Content>
        </Container>
    );
}; 