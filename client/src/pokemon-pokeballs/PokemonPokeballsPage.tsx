import { Card, Container, FlexContainer, GridContainer, Loader, SkeletonLoader, Text, Input } from '@consus/react-ui';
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
import { displayPokemon } from '../home/pokemon.utils';
import { PokemonImage } from '../pokes/components/PokemonImage/PokemonImage';
import { getPokemonImage } from '../pokes/pokemon.utils';
import {VariantSwitch} from "../collections/components/VariantSwitch/VariantSwitch";
import {useQueryParams} from "../core/router.hooks";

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

const PokemonId = styled(Text)`
    position: absolute;
    top: 4px;
    left: 4px;
`;

const Generation = styled(Text)`
    position: absolute;
    top: 4px;
    right: 4px;
`;

const EvolutionChainId = styled(Text)`
    position: absolute;
    bottom: 4px;
    right: 4px;
`;

const StickyFlexContainer = styled(FlexContainer)`
    position: sticky;
    top: 80px;
`;

const StyledCard = styled(Card)`
    position: relative;
    display: flex;
    flex-direction: column;
    gap: ${({ theme }: any) => theme.spacing.xs}px;
    height: auto;

    &:hover {
        cursor: pointer;
        opacity: 0.8;
    }
`;

const PokemonName = styled(Text)`
    margin-top: ${({ theme }: any) => theme.spacing.xxs}px;
`;

export const PokemonPokeballsPage = () => {
    const [pokemons, setPokemons] = useState<Pokemon[]>([]);
    const [loadingPokemons, setLoadingPokemons] = useState<boolean>(true);
    const [selectedPokemon, setSelectedPokemon] = useState<Pokemon | null>(null);
    const [search, setSearch] = useState<string>('');

    const [pokeballs, loadingPokeballs] = usePokeballs();
    const [saveAssociation, saving] = useSavePokemonPokeballs();
    const [removeAssociation, removing] = useRemovePokemonPokeballs();

    const [gender, setGender] = useState<PokemonGender | null>(null);
    const {variant: urlVariant = 'normal'} = useQueryParams();
    const [variantOverride, setVariantOverride] = useState<string | null>(null);
    const variant = variantOverride || urlVariant;
    const [formName, setFormName] = useState<string | null>(null);

    useEffect(() => {
        const loadPokemons = async () => {
            setLoadingPokemons(true);
            try {
                const data = await getPokemons();
                const sorted = [...data].sort((a, b) => a.specieId - b.specieId);
                setPokemons(sorted);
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
            setVariantOverride(null);
        }
    }, [selectedPokemon]);

    useEffect(() => {
        setVariantOverride(null);
    }, [urlVariant]);

    const initialValues: PokemonPokeballs | null = useMemo(() => {
        if (!selectedPokemon) return null;

        return {
            _id: currentAssociation?._id,
            pokemonId: selectedPokemon.id,
            gender,
            variant,
            formName: formName || currentAssociation?.formName || selectedPokemon.forms?.[0]?.name || null,
            pokeballKeys: currentAssociation?.pokeballKeys || [],
        };
    }, [selectedPokemon, currentAssociation, gender, variant, formName]);

    const filteredPokemons = useMemo(() => {
        const term = search.toLowerCase();
        return pokemons.filter((pokemon) => {
            const matchesName = pokemon.name.toLowerCase().includes(term);
            const matchesId = pokemon.id.toString() === search;
            const matchesEvolutionChain = pokemon.evolutionChainId?.toString() === search;
            return matchesName || matchesId || matchesEvolutionChain;
        });
    }, [pokemons, search]);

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
                        <GridContainer columns={'auto 1fr'}>
                            <VariantSwitch />
                            <Input
                                placeholder="Buscar por nombre o ID"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </GridContainer>

                        <SkeletonLoader loading={loadingPokemons} skeleton={<div />}>
                            <PokemonList>
                                {filteredPokemons.map((pokemon) => (
                                    <StyledCard onClick={() => setSelectedPokemon(pokemon)} key={pokemon.id}>
                                        <PokemonId size="xxs" color='gray.darkest'>{pokemon.id}</PokemonId>
                                        <Generation size="xxs" color='gray.darkest'>{pokemon.generation}</Generation>
                                        <PokemonName size='xs' textAlign='center'>{displayPokemon(pokemon)}</PokemonName>
                                        <PokemonImage src={getPokemonImage(pokemon, variant)}
                                            alt={pokemon.name}
                                        />
                                        <PokemonPokeballsList pokemon={pokemon} variant={variant} withBorder={false}/>
                                        <EvolutionChainId size="xxs" color='gray.darkest'>
                                            {pokemon.evolutionChainId}
                                        </EvolutionChainId>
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
                                    onFormChange={setFormName}
                                    onVariantChange={setVariantOverride}
                                />
                            </StickyFlexContainer>
                        )}
                    </div>
                </PageContainer>
            </FlexContainer>
        </Container>

    );
};
