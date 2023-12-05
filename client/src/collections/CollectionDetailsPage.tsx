import styled, {css} from 'styled-components';
import {useParams} from "react-router-dom";
import {usePokesCollected, useSelectedCollection, useUpdatePokemonCollected} from "./collection.hooks";
import {
    Button,
    Container,
    GridContainer,
    SkeletonLoader,
    Switch,
    Text,
    useQueryParams,
    useToggle
} from "@consus/react-ui";
import {useInfinitePokes} from "../pokes/pokemon.hooks";
import {HomePageSkeletons} from "../home/components/HomePageSkeletons";
import {Pokemons} from "../home/components/homePaye.layout";
import {GroupSkeletons} from "../groups/components/GroupSkeletons";
import {Pokemon, PokemonFromCollection, PokemonVariant} from "./collection.interface";
import {PokemonFromCollectionCard} from "./components/PokemonFromCollectionCard/PokemonFromCollectionCard";
import {useInView} from "react-intersection-observer";
import {useEffect, useState} from "react";
import {Status} from "../groups/group.interface";
import {PokemonFromCollectionModal} from "./components/PokemonFromCollectionModal/PokemonFromCollectionModal";
import {FiltersPanel} from "./components/FiltersPanel/FiltersPanel";
import {CollectionUtilitiesModal} from "./components/CollectionUtilitiesModal/CollectionUtilitiesModal";

const Content = styled.div`
  display: flex;
  gap: 16px;
  flex-direction: column;
  position: relative;
`

const StyledButton = styled(Button)<{hidden: boolean}>`
  ${({hidden}: any) =>
          hidden &&
          css`
            visibility: hidden;
          `}    
`

export const CollectionDetailsPage = () => {
    const {id} = useParams<{ id: string }>();
    const {ref: loadMoreRef, inView} = useInView();

    const [pokesCollected, loadingCollected] = usePokesCollected(id);
    const [collection] = useSelectedCollection(id);
    const [isPokemonModalOpen, {turnOn: turnPokemonModalOn, turnOff: turnPokemonModalOff}]: any = useToggle(false);
    const [isUtilitiesModalOpen, {turnOn: turnUtilitiesModalOn, turnOff: turnUtilitiesModalOff}]: any = useToggle(false);
    const [isFormView, setIsFormView] = useState(true);
    const [pokemon, setPokemon] = useState<Pokemon | undefined>(undefined);
    const [savePokeCollected, loadingSavePokeCollected] = useUpdatePokemonCollected();
    const {variant: variantParam, status} = useQueryParams<{ variant: PokemonVariant }>();
    const variant = variantParam || 'normal';

    const showUtilitiesButton = !!status && !!variant;

    const handleChangeFormView = () => {
        setIsFormView(!isFormView)
    }

    const handleUpdatePokemon = async (pokemon: PokemonFromCollection) => {
        await savePokeCollected(pokemon);
        turnPokemonModalOff();
    }

    const handlePokemonRightClick = async (pokemon: PokemonFromCollection) => {
        const updatedPokemon = {
            ...pokemon,
            status: 'owned' as Status
        }
        await savePokeCollected(updatedPokemon);
    }

    const handlePokemonClick = (pokemon: Pokemon) => {
        setPokemon(pokemon);
        turnPokemonModalOn();
    }

    const [
        groups,
        loading,
        fetching,
        fetchNextPage
    ] = useInfinitePokes();

    useEffect(() => {
        if (inView) {
            fetchNextPage();
        }
    }, [inView]);

    if (!collection) return <div></div>;

    const findPokeCollected = (foundPokemon = pokemon): PokemonFromCollection => {
        if(!foundPokemon)  return {
            _id: '',
            userId: '',
            collectionId: '',
            id: 0,
            region: '',
            variant: variant,
            quantity: 0,
            observations: [],
            status: '' as Status,
        }
        const pokeCollected = pokesCollected.get(`${foundPokemon.id}-${foundPokemon.region}-${variant}`);
        if(pokeCollected) return pokeCollected;
        return {
            _id: undefined as unknown as string,
            userId: undefined as unknown as string,
            collectionId: id,
            id: foundPokemon.id,
            region: foundPokemon.region,
            variant: variant,
            quantity: 0,
            observations: [],
            status: '' as Status,
        }
    }

    return (<Container>
        <CollectionUtilitiesModal isOpen={isUtilitiesModalOpen} onClose={turnUtilitiesModalOff}
                                  collectionId={id}
        />
        <PokemonFromCollectionModal pokemon={pokemon}
                                    pokemonCollected={findPokeCollected()}
                                    isOpen={isPokemonModalOpen}
                                    onClose={turnPokemonModalOff}
                                    onFormSubmit={handleUpdatePokemon}
                                    isFormView={isFormView}
                                    onChangeFormView={handleChangeFormView}
                                    variant={variant}
        />
        <Content>
            <GridContainer columns={'1fr auto'} align={'center'} mobile={{columns: 1}}>
                <Text tag={'span'}>
                    <Text size={'md'} tag={'span'}>Colección de </Text>
                    <Text size={'md'} tag={'span'} weight={'semiBold'}>{collection.name}</Text>
                </Text>
                <StyledButton variant={'secondary'} onClick={turnUtilitiesModalOn} hidden={!showUtilitiesButton}>Abrir utilidades</StyledButton>
            </GridContainer>
            <FiltersPanel />
            <SkeletonLoader loading={loading} skeleton={<HomePageSkeletons/>}>
                <Pokemons>
                    {
                        groups.map((group) => (
                            group.pokemons.map((pokemon: Pokemon) => (
                                <PokemonFromCollectionCard pokemon={pokemon}
                                                           pokemonCollected={findPokeCollected(pokemon)}
                                                           key={pokemon.id}
                                                           onClick={() => {
                                                               handlePokemonClick(pokemon);
                                                           }}
                                                           onRightClick={handlePokemonRightClick}
                                                           imageVariant={variant}
                                />
                            ))
                        ))
                    }
                    {fetching && <GroupSkeletons/>}
                </Pokemons>
            </SkeletonLoader>
            <div ref={loadMoreRef}/>
        </Content>
    </Container>)
};
