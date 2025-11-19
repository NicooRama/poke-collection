import { Card, Container, FlexContainer, Loader, SkeletonLoader, Text } from '@consus/react-ui';
import { useEffect, useMemo, useState } from 'react';
import styled from 'styled-components';
import { Pokemon } from '../collections/collection.interface';
import { PokeballImage } from '../pokeballs/components/PokeballImage';
import { usePokeballs, usePokeballsMap } from '../pokeballs/pokeball.hooks';
import { Pokeball } from '../pokeballs/pokeball.interface';
import { PokemonCard } from '../pokes/components/PokemonCard/PokemonCard';
import { getPokemons } from '../pokes/pokemon.service';
import { PokemonPokeballForm } from './components/PokemonPokeballForm';
import { usePokemonBalls, usePokemonPokeballsFor, useRemovePokemonPokeballs, useSavePokemonPokeballs } from './pokemonPokeballs.hooks';
import { PokemonGender, PokemonPokeballs, PokemonVariant } from './pokemonPokeballs.interface';
import { findPokemonPokeballs } from './pokemonPokeballs.utils';
import { PokemonPokeballsList } from './components/PokemonPokeballsList';

const PageContainer = styled.div`
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: ${({ theme }: any) => theme.spacing.lg}px;
`;

const PokemonList = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: ${({ theme }: any) => theme.spacing.sm}px;
`;

const StickyFlexContainer = styled(FlexContainer)`
    position: sticky;
    top: 80px;
`;

const StyledCard = styled(Card)`
    padding: 0;
`;

const StyledPokemonCard = styled(PokemonCard)`
    position: relative;
`;

const StyledPokemonPokeballsList = styled(PokemonPokeballsList)`
    position: absolute;
    bottom: 8px;
    left: 0;
    right: 0;
`;

export const PokemonPokeballsPage = () => {
    const [pokemons, setPokemons] = useState<Pokemon[]>([]);
    const [loadingPokemons, setLoadingPokemons] = useState<boolean>(true);
    const [selectedPokemon, setSelectedPokemon] = useState<Pokemon | null>(null);

    const [pokeballs, loadingPokeballs] = usePokeballs();
    const [saveAssociation, saving] = useSavePokemonPokeballs();
    const [removeAssociation, removing] = useRemovePokemonPokeballs();

    const [gender, setGender] = useState<PokemonGender | null>(null);
    const [variant, setVariant] = useState<PokemonVariant>('shiny');
    const [formName, setFormName] = useState<string | null>(null);

    useEffect(() => {
        const loadPokemons = async () => {
            setLoadingPokemons(true);
            try {
                const data = await getPokemons();
                setPokemons(data);
            } finally {
                setLoadingPokemons(false);
            }
        };

        loadPokemons();
    }, []);


    const [currentAssociation, loadingAssociation] = usePokemonPokeballsFor(
        selectedPokemon?.id || null,
        gender,
        variant,
        formName,
    );

    const [pokemonPokeballs, loadingPokemonPokeballs] = usePokemonBalls();

    useEffect(() => {
        if (selectedPokemon) {
            setGender((selectedPokemon as any).gender || null);
            setFormName(selectedPokemon.form || null);
        }
    }, [selectedPokemon]);

    const initialValues: PokemonPokeballs | null = useMemo(() => {
        if (!selectedPokemon) return null;

        return {
            _id: currentAssociation?._id,
            pokemonId: selectedPokemon.id,
            gender,
            variant,
            formName: currentAssociation?.formName || selectedPokemon.forms?.[0].name || null,
            pokeballKeys: currentAssociation?.pokeballKeys || [],
        };
    }, [selectedPokemon, currentAssociation, gender, variant, formName]);

    const handleSubmit = async (values: PokemonPokeballs) => {
        await saveAssociation(values);
    };

    const handleDelete = async (doc: PokemonPokeballs) => {
        if (!doc._id) return;
        await removeAssociation(doc._id);
    };

    const [pokeballsMap] = usePokeballsMap();

    return (
        <Container>
            <FlexContainer direction='column' gap='md'>
                <Text size="lg" weight="semiBold">
                    Selecciona un Pokémon
                </Text>
                <PageContainer>
                    <FlexContainer direction="column" gap="md">
                        <SkeletonLoader loading={loadingPokemons} skeleton={<div />}>
                            <PokemonList>
                                {pokemons.map((pokemon) => (
                                    <StyledCard>
                                        <StyledPokemonCard
                                            key={`${pokemon.id}-${pokemon.gender || 'none'}-${pokemon.form || 'base'}`}
                                            pokemon={pokemon}
                                            onClick={() => setSelectedPokemon(pokemon)}
                                            active={selectedPokemon?.id === pokemon.id && selectedPokemon?.form === pokemon.form}
                                            imageVariant={variant}
                                        />
                                        <StyledPokemonPokeballsList pokemon={pokemon} variant={variant} />
                                    </StyledCard>
                                ))}
                            </PokemonList>
                        </SkeletonLoader>
                    </FlexContainer>

                    <div>
                        {!selectedPokemon && (
                            <Text size="sm" color="fade" textAlign='center'>
                                Seleccioná un Pokémon para configurar sus pokeballs.
                            </Text>
                        )}
                        {(selectedPokemon && initialValues) && (
                            <StickyFlexContainer direction="column" gap="md">
                                <PokemonPokeballForm
                                    pokemon={selectedPokemon}
                                    initialValues={initialValues}
                                    pokeballs={pokeballs}
                                    loading={loadingAssociation || saving || removing || loadingPokeballs}
                                    onSubmit={handleSubmit}
                                    onDelete={currentAssociation ? handleDelete : undefined}
                                />
                            </StickyFlexContainer>
                        )}
                    </div>
                </PageContainer>
            </FlexContainer>
        </Container>

    );
};
