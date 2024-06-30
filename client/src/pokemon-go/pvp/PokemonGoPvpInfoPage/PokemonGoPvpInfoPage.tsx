import React, {useEffect} from 'react';
import styled from 'styled-components';
import {useInfinitePokeChains} from "../../../pokes/pokemon.hooks";
import {useInfinitePvpInfoChains} from "../pvpInfo.hooks";
import {useInView} from 'react-intersection-observer';
import {useStickyActive} from "../../../shared/hooks/useStickyActive";
import {Container, SkeletonLoader} from '@consus/react-ui'
import {Pokemon} from "../../../collections/collection.interface";
import {
    PokemonFromCollectionCard
} from "../../../collections/components/PokemonFromCollectionCard/PokemonFromCollectionCard";
import {GroupSkeletons} from "../../../groups/components/GroupSkeletons";
import {HomePageSkeletons} from "../../../home/components/HomePageSkeletons";
import {PokemonWithPvpInfo} from "../pvpInfo.interface";
import {PokemonWithPvpInfoCard} from "../components/PokemonWithPvpInfoCard/PokemonWithPvpInfoCard";
import {PokemonFilterName} from "../../../groups/components/PokemonFilterName";
import {LeagueRankingSortSelect} from "../components/LeagueRankingSortSelect/LeagueRankingSortSelect";
import {PvpFilterPanel} from "../components/PvpFilterPanel/PvpFilterPanel";


export interface PokemonGoPvpInfoPageProps {
    "data-testid"?: string;
}

export const PokemonsContainer = styled.div`
  display: flex;
  gap: ${({theme}: any) => theme.spacing.md}px;
    flex-wrap: wrap;
    & > div {
        flex-grow: 1;
    }
`

const Content = styled.div`
    display: flex;
    gap: 16px;
    flex-direction: column;
    position: relative;
`

export const PokemonGoPvpInfoPage = ({...props}: PokemonGoPvpInfoPageProps) => {
    const {ref: loadMoreRef, inView} = useInView();
    const stickyActive = useStickyActive(60);


    const [
        groups,
        loading,
        fetching,
        fetchNext
    ] = useInfinitePvpInfoChains(true);

    useEffect(() => {
        if (inView) {
            fetchNext();
        }
    }, [inView]);


    return (<Container data-testid={"pokemon-go-pvp-info-page"}
                       {...props}>
        <Content>
            <PvpFilterPanel />
            <SkeletonLoader loading={loading} skeleton={<HomePageSkeletons/>}>
                <PokemonsContainer>
                    {
                        groups.map((group) => (
                            group.pokemons.map((pokemon: PokemonWithPvpInfo) => (
                                <PokemonWithPvpInfoCard pokemon={pokemon} />
                            ))
                        ))
                    }
                    {fetching && <GroupSkeletons/>}
                </PokemonsContainer>
            </SkeletonLoader>
            <div ref={loadMoreRef}/>
        </Content>
    </Container>)
};
