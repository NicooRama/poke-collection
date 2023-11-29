import styled from 'styled-components';
import {useParams} from "react-router-dom";
import {usePokesCollected, useSelectedCollection, useUpdatePokemonCollected} from "./collection.hooks";
import {Container, GridContainer, SkeletonLoader, Switch, Text, useToggle} from "@consus/react-ui";
import {useInfiniteGroups} from "../groups/group.hooks";
import {useInfinitePokes} from "../core/pokemon.hooks";
import {HomePageSkeletons} from "../home/components/HomePageSkeletons";
import {Pokemons} from "../home/components/homePaye.layout";
import {GroupSkeletons} from "../groups/components/GroupSkeletons";
import {Pokemon, PokemonFromCollection, PokemonVariant} from "./collection.interface";
import {PokemonFromCollectionCard} from "./components/PokemonFromCollectionCard/PokemonFromCollectionCard";
import {useInView} from "react-intersection-observer";
import {useEffect, useState} from "react";
import {PokemonFigure, Status} from "../groups/group.interface";
import {PokemonFigureModal} from "../home/components/PokemonFigureModal";
import {PokemonFromCollectionModal} from "./components/PokemonFromCollectionModal/PokemonFromCollectionModal";
import {PokemonFilterName} from "../groups/components/PokemonFilterName";
import {FiltersPanel} from "../home/components/FiltersPanel";

const Content = styled.div`
  display: flex;
  gap: 16px;
  flex-direction: column;
  position: relative;
`

export const CollectionDetailsPage = () => {
    const {id} = useParams<{ id: string }>();
    const {ref: loadMoreRef, inView} = useInView();

    const [pokesCollected, loadingCollected] = usePokesCollected(id);
    const [collection] = useSelectedCollection(id);
    const [isPokemonModalOpen, {turnOn: turnPokemonModalOn, turnOff: turnPokemonModalOff}]: any = useToggle(false);
    const [isFormView, setIsFormView] = useState(true);
    const [pokemon, setPokemon] = useState<Pokemon | undefined>(undefined);
    const [savePokeCollected, loadingSavePokeCollected] = useUpdatePokemonCollected();

    const [isNormalVariant, setIsNormalVariant] = useState(true);


    const handleChangeFormView = () => {
        setIsFormView(!isFormView)
    }

    const handleUpdatePokemon = async (pokemon: PokemonFromCollection) => {
        await savePokeCollected(pokemon);
        turnPokemonModalOff();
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

    const variant: PokemonVariant = isNormalVariant ? 'normal' : 'shiny';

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
            <Text tag={'span'}>
                <Text size={'md'} tag={'span'}>Colección de </Text>
                <Text size={'md'} tag={'span'} weight={'semiBold'}>{collection.name}</Text>
            </Text>
            {/*<FiltersPanel />*/}
            <GridContainer columns={'auto 1fr'}
                           mobile={{columns: 1}}
            >
                <Switch checked={isNormalVariant} onChange={setIsNormalVariant} checkedText={'Normal'} unCheckedText={'Shiny'} width={100}/>
                <PokemonFilterName/>
            </GridContainer>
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
