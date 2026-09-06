import {NewEntityCard, SkeletonLoader, Text, Input, Button} from "@consus/react-ui";
import {Container, FlexContainer, GridContainer} from "../lib/@consus/react-ui/legacy";
import { PokemonForm } from './pokemonForm.interface';
import { usePokemonForms, useRemovePokemonForm, useSyncPokemonForms } from './pokemonForm.hooks';
import { PokemonFormCard } from './components/PokemonFormCard';
import { history } from '../shared/history';
import { useState } from 'react';
import { useIsAdmin } from '../authentication/role/role.hooks';
import { PokemonVariant } from '../collections/collection.interface';

import styles from './PokemonFormListPage.module.css';

export const PokemonFormListPage = () => {
    const [pokemonForms, loading] = usePokemonForms();
    const [removePokemonForm] = useRemovePokemonForm();
    const [syncPokemonForms, syncing] = useSyncPokemonForms();
    const [isAdmin] = useIsAdmin();
    const [search, setSearch] = useState('');
    const [variant, setVariant] = useState<PokemonVariant>('normal');

    const filteredPokemonForms = pokemonForms.filter((form: PokemonForm) => form.name.toLowerCase().includes(search.toLowerCase()));

    return (
        <Container>
            <div className={styles.content}>
                <div className={styles.header}>
                    <Text size={'xlg'} weight={'semiBold'}>Formas de Pokémon</Text>
                    {isAdmin && (
                        <Button onClick={() => syncPokemonForms()} disabled={syncing}>
                            {syncing ? 'Sincronizando...' : 'Sincronizar desde PokeAPI'}
                        </Button>
                    )}
                </div>
                <FlexContainer gap={'md'} align={'center'}>
                    <Input
                        placeholder={'Buscar Forma'}
                        onChange={(e) => setSearch(e.target.value)}
                        value={search}
                    />
                    <Button variant={variant === 'normal' ? 'primary' : 'secondary'} onClick={() => setVariant('normal')}>Normal</Button>
                    <Button variant={variant === 'shiny' ? 'primary' : 'secondary'} onClick={() => setVariant('shiny')}>Shiny</Button>
                </FlexContainer>
                <GridContainer columns={4}>
                    <SkeletonLoader loading={loading} skeleton={<div/>}>
                    {filteredPokemonForms.map((form: PokemonForm) => (
                        <PokemonFormCard
                            key={form._id}
                            pokemonForm={form}
                            variant={variant}
                            editUrl={`/pokemon-forms/${form._id}/editar`}
                            onRemove={removePokemonForm}
                        />
                    ))}
                    </SkeletonLoader>
                    {isAdmin && (
                        <NewEntityCard className={styles.styledNewEntityCard} description={'Agregar Forma'} onClick={() => history.push(`/pokemon-forms/nuevo`)} />
                    )}
                </GridContainer>
            </div>
        </Container>
    );
};
