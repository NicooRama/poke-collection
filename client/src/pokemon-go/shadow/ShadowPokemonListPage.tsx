import {NewEntityCard, SkeletonLoader, Text, Input} from "@consus/react-ui";
import {Container, GridContainer} from "../../lib/@consus/react-ui/legacy";
import { ShadowPokemon } from './shadowPokemon.interface';
import { useShadowPokemons, useRemoveShadowPokemon } from './shadowPokemon.hooks';
import { ShadowPokemonCard } from './components/ShadowPokemonCard';
import { history } from '../../shared/history';
import { useAllPokemons } from '../../pokes/pokemon.hooks';
import { useState } from 'react';

import styles from './ShadowPokemonListPage.module.css';

export const ShadowPokemonListPage = () => {
    const [shadowPokemons, loading] = useShadowPokemons();
    const [pokemons, loadingPokemons] = useAllPokemons();
    const [removeShadowPokemon] = useRemoveShadowPokemon();
    const [search, setSearch] = useState('');

    const filteredShadowPokemons = shadowPokemons.filter((pokemon: ShadowPokemon) => pokemon.name.toLowerCase().includes(search.toLowerCase()));

    return (
        <Container>
            <div className={styles.content}>
                <Text size={'xlg'} weight={'semiBold'}>Pokémon Sombra</Text>
                <Input
                    placeholder={'Buscar Pokémon'}
                    onChange={(e) => setSearch(e.target.value)}
                    value={search}
                />
                <GridContainer columns={4}>
                    <SkeletonLoader loading={loading} skeleton={<div/>}>
                    {filteredShadowPokemons.map((pokemon: ShadowPokemon) => (
                        <ShadowPokemonCard
                            key={pokemon._id}
                            shadowPokemon={pokemon}
                            pokemon={pokemons.find(p => String(p.id) === String(pokemon.id))}
                            editUrl={`/go/shadow/${pokemon._id}/editar`}
                            onRemove={removeShadowPokemon}
                        />
                    ))}
                    </SkeletonLoader>
                    <NewEntityCard className={styles.styledNewEntityCard} description={'Agregar Pokémon Sombra'} onClick={() => history.push(`/go/shadow/nuevo`)} />
                </GridContainer>
            </div>
        </Container>
    );
};
