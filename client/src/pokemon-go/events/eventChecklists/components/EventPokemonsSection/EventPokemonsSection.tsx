import React, {useState} from 'react';
import {getSectionName, getUserPokemon, scheduleToString} from '../../eventChecklist.utils';
import {Card, Divider, TagList, Text, Collapse} from "@consus/react-ui";
import {FlexContainer} from "../../../../../lib/@consus/react-ui/legacy";
import {EventPokemon} from "../../eventChecklist.interface";
import {Pokemon} from "../../../../../collections/collection.interface";
import {UserEventPokemon} from "../../userEventChecklist.interface";
import {EventCheckPokemonCard} from "../../../components/EventCheckPokemonCard/EventCheckPokemonCard";
import { PokemonCardsContainer } from '../../../../shared/components/styled';
import styles from './EventPokemonsSection.module.css';

export interface EventPokemonsSectionProps {
    pokes: { [id: number]: Pokemon };
    userPokes: UserEventPokemon[];
    pokemonsSection: {
        schedules?: [[string, string]],
        pokemons: EventPokemon[],
    }[];
    onUpdateUserPoke: (userPoke: UserEventPokemon) => Promise<any>;
    title: string;
    type: 'biome' | 'raid' | 'egg' | 'unown' | 'common';
    "data-testid"?: string;
    loadingUserPoke: boolean;
}

export const EventPokemonsSection = ({
                                         pokemonsSection,
                                         title,
                                         pokes,
                                         userPokes,
                                         type,
                                         onUpdateUserPoke,
                                         loadingUserPoke,
                                     }: EventPokemonsSectionProps) => {

    if (pokemonsSection.length === 0) {
        return null;
    }

    return (<>
        <Collapse title={title} titleProps={{size: 'lg', weight: 'regular'}} initialOpen={false}>
            <div className={styles.content}>
                <Divider/>
                {pokemonsSection.length > 0 && <div className={styles.sectionContainer}>
                    {
                        pokemonsSection.map(section => {
                            const sectionName = getSectionName(section as any, type);
                            const hasSchedules = section.schedules && section.schedules?.length > 0;

                            return (<Card>
                                <FlexContainer direction={'column'} gap={'md'}>
                                    {(sectionName || hasSchedules) && <div className={styles.pokemonSectionHeader}>
                                        <Text size={'sm'} weight={'semiBold'}>{sectionName}</Text>
                                        {hasSchedules && <TagList items={section.schedules ?? []} render={scheduleToString}/>}
                                    </div>}
                                    <PokemonCardsContainer>
                                        {section.pokemons.map(sectionPoke => (
                                            <EventCheckPokemonCard pokemon={pokes[sectionPoke.id]}
                                                                   eventPokemon={sectionPoke}
                                                                   userPokemon={getUserPokemon(sectionPoke, userPokes)}
                                                                   onUpdateUserPoke={onUpdateUserPoke}
                                                                   loading={loadingUserPoke}
                                            />
                                        ))}
                                    </PokemonCardsContainer>
                                </FlexContainer>
                            </Card>)
                        })
                    }
                </div>}
            </div>
        </Collapse>
    </>)
};
