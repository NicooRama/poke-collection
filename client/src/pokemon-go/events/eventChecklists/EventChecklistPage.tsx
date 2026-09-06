import {useEventChecklist} from "./eventChecklist.hooks";
import {Container} from "../../../lib/@consus/react-ui/legacy";
import {useParams} from "react-router-dom";
import {usePokesByIds} from "../../../pokes/pokemon.hooks";
import {filterEventChecklist, getPokemonIds} from './eventChecklist.utils';
import {Text, SkeletonLoader, Loader} from '@consus/react-ui';
import React, {useEffect, useState} from "react";
import {EventPokemonsSection} from "./components/EventPokemonsSection/EventPokemonsSection";
import {useUpdateUserPokemonEventChecklist, useUserEventChecklist} from "./userEventChecklist.hooks";
import {StatusFilter} from "../../../core/components/StatusFilter/StatusFilter";
import {useQueryParams} from "../../../core/router.hooks";
import {PokemonFilterName} from "../../../groups/components/PokemonFilterName";
import styles from './EventChecklistPage.module.css';

export const EventChecklistPage = () => {
    const {id = ''} = useParams<{id: string }>();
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
                eventChecklist && filteredEventChecklist && <div className={styles.content}>
                    <div className={styles.filtersContainer}>
                        <PokemonFilterName/>
                        <StatusFilter/>
                    </div>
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
                </div>
            }
        </SkeletonLoader>
    </Container>)
};
