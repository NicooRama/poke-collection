import React, {useState} from 'react';


import styled from 'styled-components';
import {findUserPokemonCb, getSectionName, getUserPokemon, scheduleToString} from "../../eventChecklist.utils";
import {Card, Divider, FlexContainer, TagList, Text, Collapse} from "@consus/react-ui";
import {EventPokemon} from "../../eventChecklist.interface";
import {Pokemon} from "../../../../../collections/collection.interface";
import {UserEventPokemon} from "../../userEventChecklist.interface";
import {EventCheckPokemonCard} from "../../../components/EventCheckPokemonCard/EventCheckPokemonCard";

const SectionContainer = styled.div`
    display: flex;
    gap: ${({theme}: any) => theme.spacing.md}px;
    flex-direction: column;
`

const PokemonSectionHeader = styled.div`
    display: flex;
    align-items: center;
    gap: ${({theme}: any) => theme.spacing.sm}px;
    justify-content: space-between;
`

const PokemonCardsContainer = styled.div`
    display: flex;
    gap: ${({theme}: any) => theme.spacing.md}px;
    flex-direction: row;
    flex-wrap: wrap;
    justify-content: center;
`

const Content = styled.div`
    display: flex;
    gap: ${({theme}: any) => theme.spacing.md}px;
    flex-direction: column;
    padding-top: ${({theme}: any) => theme.spacing.sm}px;

`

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
    const [collapse, setCollapse] = useState(false);

    if (pokemonsSection.length === 0) {
        return null;
    }

    return (<>
        <Collapse title={title} titleProps={{size: 'lg', weight: 'regular'}} open={collapse}
                  onToggle={() => setCollapse(!collapse)}>
            <Content>
                <Divider/>
                {pokemonsSection.length > 0 && <SectionContainer>
                    {
                        pokemonsSection.map(section => {
                            const sectionName = getSectionName(section as any, type);
                            const hasSchedules = section.schedules && section.schedules?.length > 0;

                            return (<Card>
                                <FlexContainer direction={'column'} gap={'sm'}>
                                    {(sectionName || hasSchedules) && <PokemonSectionHeader>
                                        <Text size={'sm'} weight={'semiBold'}>{sectionName}</Text>
                                        {hasSchedules && <TagList items={section.schedules} render={scheduleToString}/>}
                                    </PokemonSectionHeader>}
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
                </SectionContainer>}
            </Content>
        </Collapse>
    </>)
};
