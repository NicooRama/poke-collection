import {Container, SkeletonLoader, useToggle} from "@consus/react-ui";
import {useEffect, useState} from "react";
import './modal.styles.css';
import {PokemonFigureModal} from "./components/PokemonFigureModal";
import {GroupModal} from "./components/GroupModal";
import {GroupCard} from "./components/GroupCard";
import {SummaryHeader} from "./components/SummaryHeader";
import {GroupCardSkeleton} from "./components/GroupCardSkeleton";
import {HomePageSkeletons} from "./components/HomePageSkeletons";
import {FiltersPanel} from "./components/FiltersPanel";
import {GroupGrid, PageContent, Toolbar} from "./components/homePaye.layout";
import {useProviders} from "../providers/provider.hooks";
import {useInfiniteGroups, useSummary, useUpdateGroup, useUpdatePokemon} from "../groups/group.hooks";
import {Group, PokemonFigure, Status, Variant} from "../groups/group.interface";
import {useInView} from "react-intersection-observer";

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
    const [group, setGroup] = useState<Group | undefined>(undefined);

    const [isPokemonModalOpen, {turnOn: turnPokemonModalOn, turnOff: turnPokemonModalOff}]: any = useToggle(false);
    const [isGroupModalOpen, {turnOn: turnGroupModalOn, turnOff: turnGroupModalOff}]: any = useToggle(false);
    const [isFormView, setIsFormView] = useState(false);

    const handleChangeFormView = () => setIsFormView(!isFormView);

    const handleFigureOpen = (figure: PokemonFigure, selectedGroup: Group) => {
        setGroup(selectedGroup);
        setPokemon(figure);
        setIsFormView(false);
        turnPokemonModalOn();
    }

    const handleGroupOpen = (selectedGroup: Group) => {
        setGroup(selectedGroup);
        setIsFormView(false);
        turnGroupModalOn();
    }

    const changeStatus = async (figure: PokemonFigure, status: Status, selectedGroup: Group) => {
        if (figure.status === status) return;
        setPokemon((prev) => prev && prev.name === figure.name ? {...prev, status} : prev);
        await updatePokemon({
            groupId: selectedGroup._id,
            pokemon: {...figure, status},
            prevPokemonState: figure,
        });
    }

    const changeVariantStatus = async (figure: PokemonFigure, variant: Variant, status: Status, selectedGroup: Group) => {
        if (variant.status === status) return;
        const updatedFigure = {
            ...figure,
            variants: (figure.variants || []).map((current) => current.variantId === variant.variantId ? {...current, status} : current),
        };
        setPokemon((prev) => prev && prev.name === figure.name ? updatedFigure : prev);
        await updatePokemon({
            groupId: selectedGroup._id,
            pokemon: updatedFigure,
            prevPokemonState: figure,
        });
    }

    const handleSavePokemon = async (values: PokemonFigure, selectedGroup = group) => {
        await updatePokemon({
            groupId: selectedGroup?._id,
            pokemon: values,
            prevPokemonState: selectedGroup?.pokemons.find((p: PokemonFigure) => p.name === values.name),
        });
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
        <PageContent>
            <SummaryHeader summary={summary} loading={loadingSummary}/>

            <Toolbar>
                <FiltersPanel/>
            </Toolbar>

            <PokemonFigureModal pokemon={pokemon}
                                providers={providers}
                                isOpen={isPokemonModalOpen}
                                onClose={turnPokemonModalOff}
                                onFormSubmit={handleSavePokemon}
                                onStatusChange={(figure, status) => group && changeStatus(figure, status, group)}
                                onVariantStatusChange={(figure, variant, status) => group && changeVariantStatus(figure, variant, status, group)}
                                isFormView={isFormView}
                                onChangeFormView={handleChangeFormView}/>

            <GroupModal group={group}
                        isFormView={isFormView}
                        isOpen={isGroupModalOpen}
                        onChangeFormView={handleChangeFormView}
                        onFormSubmit={handleSaveGroup}
                        onClose={turnGroupModalOff}
                        providers={providers}/>

            <SkeletonLoader loading={loading} skeleton={<HomePageSkeletons/>}>
                <GroupGrid>
                    {
                        groups.map((currentGroup: Group) => (
                            <GroupCard key={currentGroup._id}
                                       group={currentGroup}
                                       onFigureOpen={handleFigureOpen}
                                       onGroupOpen={handleGroupOpen}
                                       onStatusChange={changeStatus}
                                       onFigureRightClick={(figure, selectedGroup) => changeStatus(figure, 'owned', selectedGroup)}/>
                        ))
                    }
                    {
                        fetching && <>
                            <GroupCardSkeleton/>
                            <GroupCardSkeleton/>
                            <GroupCardSkeleton/>
                        </>
                    }
                </GroupGrid>
            </SkeletonLoader>

            <div ref={loadMoreRef}/>
        </PageContent>
    </Container>)
};
