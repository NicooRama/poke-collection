import {useEventChecklist} from "./eventChecklist.hooks";
import {Container} from '@consus/react-ui';
import {useParams} from "react-router-dom";
import {usePokesByIds} from "../../pokes/pokemon.hooks";
import {filterEventChecklist, getPokemonIds, schedulesToString, scheduleToString} from "./eventChecklist.utils";
import {Text, Divider, TagList, Card, SkeletonLoader, Loader, GridContainer} from "@consus/react-ui";
import React, {useEffect, useState} from "react";
import styled from "styled-components";
import {PokemonCard} from "../../pokes/components/PokemonCard/PokemonCard";
import {EventCheckPokemonCard} from "./components/EventCheckPokemonCard/EventCheckPokemonCard";
import {EventPokemonsSection} from "./components/EventPokemonsSection/EventPokemonsSection";
import {useUpdateUserPokemonEventChecklist, useUserEventChecklist} from "./userEventChecklist.hooks";
import {StatusFilter} from "../../core/components/StatusFilter/StatusFilter";
import {statusList} from "../../groups/group.interface";
import {mobileMediaQuery} from "@consus/react-ui";
import {useQueryParams} from "../../core/router.hooks";
import {PokemonFilterName} from "../../groups/components/PokemonFilterName";

const Content = styled.div`
    display: flex;
    gap: ${({theme}: any) => theme.spacing.md}px;
    flex-direction: column;
`

const FiltersContainer = styled.div`
    display: grid;
    grid-template-columns: 1fr auto;
    gap: ${({theme}: any) => theme.spacing.md}px;

    ${mobileMediaQuery} {
        grid-template-columns: 1fr;
    }
`

export const EventChecklistPage = () => {
    const {id} = useParams<{ id: string }>();
    const [eventChecklist, loadingChecklist] = useEventChecklist(id);
    const [pokes, loadingPokes] = usePokesByIds(getPokemonIds(eventChecklist));
    const [userEventChecklist, loadingUserChecklist] = useUserEventChecklist(eventChecklist?.key);
    const [updateUserEventPokemon, updating] = useUpdateUserPokemonEventChecklist(eventChecklist?.key);
    const filters = useQueryParams();
    const [filteredEventChecklist, setFilteredEventChecklist] = useState(eventChecklist);

    useEffect(() => {
        setFilteredEventChecklist(eventChecklist);
    }, [eventChecklist]);

    useEffect(() => {
        if (!filteredEventChecklist) {
            return;
        }
        setFilteredEventChecklist(filterEventChecklist(eventChecklist, userEventChecklist?.pokemons || [], pokes, filters));
    }, [filters.status, filters.name]);

    const commonSectionProps = {
        pokes,
        userPokes: userEventChecklist?.pokemons || [],
        loadingUserPoke: loadingUserChecklist,
        onUpdateUserPoke: updateUserEventPokemon,
    }

    return (<Container>
        <SkeletonLoader loading={loadingChecklist || loadingPokes} skeleton={<Loader/>}>
            {
                eventChecklist && filteredEventChecklist && <Content>
                    <FiltersContainer>
                        <PokemonFilterName/>
                        <StatusFilter/>
                    </FiltersContainer>
                    <Text size={'xlg'}>{eventChecklist.name}</Text>
                    <EventPokemonsSection pokemonsSection={filteredEventChecklist.biomes}
                                          title={"Biomas"}
                                          type={'biome'}
                                          {...commonSectionProps}
                    />
                    <EventPokemonsSection pokemonsSection={[filteredEventChecklist.commons]}
                                          title={"Generales"}
                                          type={'common'}
                                          {...commonSectionProps}
                    />
                    <EventPokemonsSection pokemonsSection={filteredEventChecklist.raids}
                                          title={"Raids"}
                                          type={'raid'}
                                          {...commonSectionProps}
                    />
                    <EventPokemonsSection pokemonsSection={filteredEventChecklist.eggs}
                                          title={"Huevos"}
                                          type={'egg'}
                                          {...commonSectionProps}
                    />
                    {
                        filteredEventChecklist.unowns?.pokemons?.length > 0 &&
                        <EventPokemonsSection pokemonsSection={[filteredEventChecklist.unowns]}
                                              title={"Unowns"}
                                              type={'unown'}
                                              {...commonSectionProps}
                        />
                    }
                </Content>
            }
        </SkeletonLoader>
    </Container>)
};
