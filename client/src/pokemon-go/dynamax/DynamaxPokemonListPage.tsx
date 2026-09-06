import {NewEntityCard, SkeletonLoader, Text, Input} from "@consus/react-ui";
import {Container, GridContainer} from "../../lib/@consus/react-ui/legacy";
import { DynamaxPokemon } from './dynamaxPokemon.interface';
import { useDynamaxPokemons, useRemoveDynamaxPokemon } from './dynamaxPokemon.hooks';
import { DynamaxPokemonCard } from './components/DynamaxPokemonCard';
import { history } from '../../shared/history';
import { useAllPokemons } from '../../pokes/pokemon.hooks';
import { useState } from 'react';
import styles from './DynamaxPokemonListPage.module.css';

export const DynamaxPokemonListPage = () => {
    const [dynamaxPokemons, loading] = useDynamaxPokemons();
    const [pokemons, loadingPokemons] = useAllPokemons();
    const [removeDynamaxPokemon] = useRemoveDynamaxPokemon();
    const [search, setSearch] = useState('');

    const filteredDynamaxPokemons = dynamaxPokemons.filter((pokemon: DynamaxPokemon) => pokemon.name.toLowerCase().includes(search.toLowerCase()));

    return (
        <Container>
            <div className={styles.content}>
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
                    <NewEntityCard className={styles.styledNewEntityCard} description={'Agregar Pokémon Dynamax'} onClick={() => history.push(`/go/dynamax/nuevo`)} />
                </GridContainer>
            </div>
        </Container>
    );
}; 