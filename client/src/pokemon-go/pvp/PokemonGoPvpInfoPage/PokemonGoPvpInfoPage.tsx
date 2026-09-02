import React, {useEffect} from 'react';
import {useInfinitePvpInfoChains} from "../pvpInfo.hooks";
import {useInView} from 'react-intersection-observer';
import {useStickyActive} from "../../../shared/hooks/useStickyActive";
import {Container, SkeletonLoader} from '@consus/react-ui'
import {GroupSkeletons} from "../../../groups/components/GroupSkeletons";
import {HomePageSkeletons} from "../../../home/components/HomePageSkeletons";
import {PokemonWithPvpInfo} from "../pvpInfo.interface";
import {PokemonWithPvpInfoCard} from "../components/PokemonWithPvpInfoCard/PokemonWithPvpInfoCard";
import {PvpFilterPanel} from "../components/PvpFilterPanel/PvpFilterPanel";
import {ComponentPropsWithoutRef} from 'react';
import {cx} from '../../../shared/styles/cx';
import styles from './PokemonGoPvpInfoPage.module.css';

export interface PokemonGoPvpInfoPageProps {
    "data-testid"?: string;
}
export const PokemonsContainer = ({className, ...props}: ComponentPropsWithoutRef<'div'>) => (
    <div {...props} className={cx(styles.pokemonsContainer, className)}/>
);export const PokemonGoPvpInfoPage = ({...props}: PokemonGoPvpInfoPageProps) => {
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
        <div className={styles.content}>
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
        </div>
    </Container>)
};
