import {Card, SkeletonLoader, Text, Input} from "@consus/react-ui";
import {Container, FlexContainer, GridContainer} from "../lib/@consus/react-ui/legacy";
import { useEffect, useMemo, useState } from 'react';
import { Pokemon } from '../collections/collection.interface';
import {usePokeballs} from '../pokeballs/pokeball.hooks';
import { getPokemons } from '../pokes/pokemon.service';
import { PokemonPokeballForm } from './components/PokemonPokeballForm';
import { usePokemonBalls, usePokemonPokeballsFor, useRemovePokemonPokeballs, useSavePokemonPokeballs } from './pokemonPokeballs.hooks';
import {PokemonGender, PokemonPokeballs} from './pokemonPokeballs.interface';
import { PokemonPokeballsList } from './components/PokemonPokeballsList';
import { displayPokemon } from '../home/pokemon.utils';
import { PokemonImage } from '../pokes/components/PokemonImage/PokemonImage';
import { getPokemonImage } from '../pokes/pokemon.utils';
import {VariantSwitch} from "../collections/components/VariantSwitch/VariantSwitch";
import {useQueryParams} from "../core/router.hooks";
import styles from './PokemonPokeballsPage.module.css';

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
            <FlexContainer direction='column' gap='lg'>
                <Text size="lg" weight="semiBold">
                    Selecciona un Pokémon
                </Text>
                <div className={styles.pageContainer}>
                    <FlexContainer direction="column" gap="lg">
                        <GridContainer columns={'auto 1fr'}>
                            <VariantSwitch />
                            <Input
                                placeholder="Buscar por nombre o ID"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </GridContainer>

                        <SkeletonLoader loading={loadingPokemons} skeleton={<div />}>
                            <div className={styles.pokemonList}>
                                {filteredPokemons.map((pokemon) => (
                                    <Card className={styles.styledCard} onClick={() => setSelectedPokemon(pokemon)} key={pokemon.id}>
                                        <Text className={styles.pokemonId} size="xxs" intent={'neutral'}>{pokemon.id}</Text>
                                        <Text className={styles.generation} size="xxs" intent={'neutral'}>{pokemon.generation}</Text>
                                        <Text className={styles.pokemonName} size='xs' textAlign='center'>{displayPokemon(pokemon)}</Text>
                                        <PokemonImage src={getPokemonImage(pokemon, variant)}
                                            alt={pokemon.name}
                                        />
                                        <PokemonPokeballsList pokemon={pokemon} variant={variant} withBorder={false}/>
                                        <Text className={styles.evolutionChainId} size="xxs" intent={'neutral'}>
                                            {pokemon.evolutionChainId}
                                        </Text>
                                    </Card>
                                ))}
                            </div>
                        </SkeletonLoader>
                    </FlexContainer>
                    <div>
                        {!selectedPokemon && (
                            <Text size="sm" color="fade" textAlign='center'>
                                Seleccioná un Pokémon para configurar sus pokeballs.
                            </Text>
                        )}
                        {(selectedPokemon && initialValues) && (
                            <FlexContainer className={styles.stickyFlexContainer} direction="column" gap="lg">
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
                            </FlexContainer>
                        )}
                    </div>
                </div>
            </FlexContainer>
        </Container>

    );
};
