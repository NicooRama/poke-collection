import { Container, GridContainer, NewEntityCard, SkeletonLoader, Text, Input, Button } from '@consus/react-ui';
import { PokemonForm } from './pokemonForm.interface';
import { usePokemonForms, useRemovePokemonForm, useSyncPokemonForms } from './pokemonForm.hooks';
import { PokemonFormCard } from './components/PokemonFormCard';
import { history } from '../shared/history';
import styled from 'styled-components';
import { useState } from 'react';
import { useIsAdmin } from '../authentication/role/role.hooks';

const Content = styled.div`
    display: flex;
    flex-direction: column;
    gap: ${({ theme }) => theme.spacing.sm}px;
`

const Header = styled.div`
    display: flex;
    justify-content: space-between;
    align-items: center;
`

const StyledNewEntityCard = styled(NewEntityCard)`
    height: 100%;
    box-sizing: border-box;
    display: flex;
    justify-content: center;
    align-items: center;
`

export const PokemonFormListPage = () => {
    const [pokemonForms, loading] = usePokemonForms();
    const [removePokemonForm] = useRemovePokemonForm();
    const [syncPokemonForms, syncing] = useSyncPokemonForms();
    const [isAdmin] = useIsAdmin();
    const [search, setSearch] = useState('');

    const filteredPokemonForms = pokemonForms.filter((form: PokemonForm) => form.name.toLowerCase().includes(search.toLowerCase()));

    return (
        <Container>
            <Content>
                <Header>
                    <Text size={'xlg'} weight={'semiBold'}>Formas de Pokémon</Text>
                    {isAdmin && (
                        <Button onClick={() => syncPokemonForms()} disabled={syncing}>
                            {syncing ? 'Sincronizando...' : 'Sincronizar desde PokeAPI'}
                        </Button>
                    )}
                </Header>
                <Input
                    placeholder={'Buscar Forma'}
                    onChange={(e) => setSearch(e.target.value)}
                    value={search}
                />
                <GridContainer columns={4}>
                    <SkeletonLoader loading={loading} skeleton={<div/>}>
                    {filteredPokemonForms.map((form: PokemonForm) => (
                        <PokemonFormCard
                            key={form._id}
                            pokemonForm={form}
                            editUrl={`/pokemon-forms/${form._id}/editar`}
                            onRemove={removePokemonForm}
                        />
                    ))}
                    </SkeletonLoader>
                    {isAdmin && (
                        <StyledNewEntityCard description={'Agregar Forma'} onClick={() => history.push(`/pokemon-forms/nuevo`)} />
                    )}
                </GridContainer>
            </Content>
        </Container>
    );
};
