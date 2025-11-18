import { useEffect, useMemo, useState } from 'react';
import { Container, FlexContainer, SkeletonLoader, Text, Card } from '@consus/react-ui';
import styled from 'styled-components';
import { Pokemon } from '../collections/collection.interface';
import { getPokemons } from '../pokes/pokemon.service';
import { PokemonCard } from '../pokes/components/PokemonCard/PokemonCard';
import { PokemonPokeballs, PokemonGender, PokemonVariant } from './pokemonPokeballs.interface';
import { usePokeballs } from '../pokeballs/pokeball.hooks';
import { PokemonPokeballForm } from './components/PokemonPokeballForm';
import { usePokemonPokeballsFor, useRemovePokemonPokeballs, useSavePokemonPokeballs } from './pokemonPokeballs.hooks';
import { displayPokemon } from '../home/pokemon.utils';
import { PokemonImage } from '../pokes/components/PokemonImage/PokemonImage';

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


const StyledCard = styled(Card)`
    padding: 0;
`;

const StyledPokemonCard = styled(PokemonCard)`
    /* background-color: white;
    border: 1px solid ${({ theme }: any) => theme.colors.gray.black};
    border-radius: ${({ theme }: any) => theme.borderRadius}px;
    margin: 0; */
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

    const pokemonId = selectedPokemon?.id || null;

    const [currentAssociation, loadingAssociation] = usePokemonPokeballsFor(
        pokemonId,
        gender,
        variant,
        formName,
    );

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
            formName,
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
                                </StyledCard>
                            ))}
                        </PokemonList>
                    </SkeletonLoader>
                </FlexContainer>

                <div>
                    {!selectedPokemon && (
                        <Text size="sm" color="fade">
                            Seleccioná un Pokémon para configurar sus pokeballs.
                        </Text>
                    )}
                    {selectedPokemon && initialValues && (
                        <FlexContainer direction="column" gap="md">
                            <PokemonPokeballForm
                                pokemon={selectedPokemon}
                                initialValues={initialValues}
                                pokeballs={pokeballs}
                                loading={loadingAssociation || saving || removing || loadingPokeballs}
                                onSubmit={handleSubmit}
                                onDelete={currentAssociation ? handleDelete : undefined}
                            />
                        </FlexContainer>
                    )}
                </div>
            </PageContainer>
        </FlexContainer>
        </Container>

    );
};
