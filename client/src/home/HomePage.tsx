import {Card, Container, SkeletonLoader, SkeletonSquare, useToggle, Text} from "@consus/react-ui";
import styled from "styled-components";
import {useEffect, useState} from "react";
import {PokemonFigureCard} from "./components/PokemonFigureCard";
import {TotalChart} from "./components/TotalChart";
import './modal.styles.css';
import {PokemonFigureModal} from "./components/PokemonFigureModal";
import {GroupModal} from "./components/GroupModal";
import {DonationButton} from "../shared/components/donation-button/DonationButton";
import {Content, LeftColumn, Pokemons} from "./components/homePaye.layout";
import {HomePageSkeletons} from "./components/HomePageSkeletons";
import {FiltersPanel} from "./components/FiltersPanel";
import {useProviders} from "../providers/provider.hooks";
import {useInfiniteGroups, useSummary, useUpdateGroup, useUpdatePokemon} from "../groups/group.hooks";
import {Group, PokemonFigure} from "../groups/group.interface";
import {useInView} from "react-intersection-observer";
import {GroupSkeletons} from "../groups/components/GroupSkeletons";



const TotalChartCard = styled(Card)`
  width: fill-available;
  box-shadow: none;
`

const SummaryTypesCard = styled(TotalChartCard)`
    display: grid;
  gap: ${({theme}: any) => theme.spacing.xxs}px;
`

export const HomePage = () => {
    const [
        groups,
        loading,
        fetching,
        fetchNextPage
    ] = useInfiniteGroups();
    const {ref: loadMoreRef, inView} = useInView();
    const [summary, loadingSummary] = useSummary();

    const [providers] = useProviders();

    const [updateGroup] = useUpdateGroup();
    const [updatePokemon] = useUpdatePokemon();

    const [pokemon, setPokemon] = useState<PokemonFigure | undefined>(undefined);
    const [group, setGroup] = useState<any>(undefined);

    const [isPokemonModalOpen, {turnOn: turnPokemonModalOn, turnOff: turnPokemonModalOff}]: any = useToggle(false);
    const [isGroupModalOpen, {turnOn: turnGroupModalOn, turnOff: turnGroupModalOff}]: any = useToggle(false);
    const [isFormView, setIsFormView] = useState(true);

    const handleChangeFormView = () => {
        setIsFormView(!isFormView)
    }

    const handlePokemonClick = (pokemon: PokemonFigure) => {
        setPokemon(pokemon);
        turnPokemonModalOn();
    }

    const saveAsOwned = async (values: PokemonFigure, group: any) => {
        const pokemon = {...values, _id: undefined, position: undefined};
        pokemon.status = 'owned';
        await handleSavePokemon(pokemon as any, group);
    }

    const handleSavePokemon = async (values: PokemonFigure, selectedGroup = group) => {
        await updatePokemon({groupId: selectedGroup._id, pokemon: values, prevPokemonState: selectedGroup.pokemons.find((pokemon: PokemonFigure) => pokemon.name === values.name )});
        turnPokemonModalOff();
    }

    const handleSaveGroup = async (selectedGroup: Group) => {
        await updateGroup(selectedGroup);
        setIsFormView(false);
    }

    useEffect(() => {
        if (inView) {
            fetchNextPage();
        }
    }, [inView]);


    return (<Container>
        <LeftColumn>
            {
                loadingSummary ? <SkeletonSquare width={'244px'} height={'134px'}/> : <TotalChartCard>
                    <TotalChart summary={summary}/>
                </TotalChartCard>
            }
            {
                loadingSummary ? <SkeletonSquare width={'244px'} height={'114px'}/> : <SummaryTypesCard>
                    <Text size={'xs'}>Originales: {summary.isOriginal}</Text>
                    <Text size={'xs'}>Bootlegs: {summary.isBootLeg}</Text>
                    <Text size={'xs'}>Vintage: {summary.isVintage}</Text>
                    <Text size={'xs'}>Con caja: {summary.withBox}</Text>
                </SummaryTypesCard>
            }
            <DonationButton/>
        </LeftColumn>
        <Content>
                <>
                    <PokemonFigureModal pokemon={pokemon}
                                        providers={providers}
                                        isOpen={isPokemonModalOpen}
                                        onClose={turnPokemonModalOff}
                                        onFormSubmit={handleSavePokemon}
                                        isFormView={isFormView}
                                        onChangeFormView={handleChangeFormView}
                    />
                    <GroupModal group={group}
                                isFormView={isFormView}
                                isOpen={isGroupModalOpen}
                                onChangeFormView={handleChangeFormView}
                                onFormSubmit={handleSaveGroup}
                                onClose={turnGroupModalOff}
                                providers={providers}
                    />
                    <FiltersPanel/>
                    <SkeletonLoader loading={loading} skeleton={<HomePageSkeletons />}>
                        <Pokemons>
                            {groups.map((group: Group) => (
                                group.pokemons.map((pokemon: any) => (
                                    <PokemonFigureCard pokemon={pokemon}
                                                       group={group}
                                                       onMiddleClick={() => {
                                                     setGroup(group);
                                                     turnGroupModalOn();
                                                 }}
                                                       onClick={(pokemon) => {
                                                     setGroup(group);
                                                     handlePokemonClick(pokemon);
                                                 }}
                                                       onRightClick={async (pokemon) => {
                                                     await saveAsOwned(pokemon, group);
                                                 }}
                                    />
                                ))
                            ))}
                            {fetching && <GroupSkeletons /> }
                        </Pokemons>
                    </SkeletonLoader>
                    <div ref={loadMoreRef} />
                </>
        </Content>
    </Container>)
};
