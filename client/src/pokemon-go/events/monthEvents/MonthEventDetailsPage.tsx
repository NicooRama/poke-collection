
import styled from 'styled-components';
import { useParams } from "react-router-dom";
import { useSelectedMonthEvent } from "./monthEvent.hooks";
import { If, Container, Text, FlexContainer, Card, Divider } from "@consus/react-ui";
import { monthEventTitle, renderBonusType } from './monthEvent.utils';
import moment from 'moment';
import { StrUtils } from '@consus/js-utils';
import { faCalendar } from '@fortawesome/free-regular-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { PokemonCardsContainer } from '../../../core/components/PokemonCardsContainer/PokemonsCardsContainer';
import { useAllPokemons, usePokesByIds } from '../../../pokes/pokemon.hooks';
import { EventCheckPokemonCard } from '../components/EventCheckPokemonCard/EventCheckPokemonCard';
import { getPokemonsIds } from './monthEvent.utils';
import RaidImage from '../../../collections/assets/raid.png';
import WildIcon from '../../../../public/assets/go/others/wild.png';
import EggIcon from '../../../../public/assets/go/others/egg.png';
import PokemonIcon from '../../../../public/assets/go/others/pokemon.png';
import IncenseIcon from '../../../../public/assets/go/others/incense.png';
import LureIcon from '../../../../public/assets/go/others/lure.png';
import FieldResearchIcon from '../../../../public/assets/go/others/fieldResearch.png';
import { EventPokemon } from '../eventChecklists/eventChecklist.interface';
import { UserEventPokemon } from '../eventChecklists/userEventChecklist.interface';
import { PokemonCard } from '../../../pokes/components/PokemonCard/PokemonCard';
import { Pokemon } from '../../../collections/collection.interface';

export const StyledPokemonCardsContainer = styled(PokemonCardsContainer)`
    justify-content: flex-start;
`

export const SectionIcon = styled.img`
    width: auto;
    height: 60px;
    align-self: center;
`

const BonusesCard = styled(Card)`
    display: flex;
    flex-direction: column;
    gap: ${({ theme }: any) => theme.spacing.xxs}px;
`
const StyledPokemonCard = styled(PokemonCard)`
    margin: 0;

    &:hover {
        opacity: 1;
        background-color: inherit;
        cursor: default;
    }
`

const PokemonCardItem = ({ pokemon }: { pokemon: Pokemon }) => <StyledPokemonCard pokemon={pokemon} size={'small'} />;

export const MonthEventDetailsPage = () => {
    const { id } = useParams<{ id: string }>();
    const [monthEvent] = useSelectedMonthEvent(id);
    const [pokes, loadingPokes] = usePokesByIds(getPokemonsIds(monthEvent));


    if (!monthEvent || loadingPokes) return <div></div>;

    const dateToStr = (date: string) => {
        return StrUtils.firstCapitalize(moment(date).format('DD [de] MMMM [a las] HH:mm'));
    }

    const generateUserPokemon = (pokemon: EventPokemon): UserEventPokemon => {
        return {
            ...pokemon,
            status: 'pending',
            quantity: 0,
            desiredQuantity: 0
        }
    }

    return (<Container>
        <FlexContainer direction={'column'}>
            <Text size={'lg'} weight='semiBold'>{monthEventTitle(monthEvent)}</Text>
            <Card>
                <FlexContainer align={'center'}>
                    <FontAwesomeIcon icon={faCalendar} />
                    <Text size={'sm'}>{dateToStr(monthEvent.startDate)} - {dateToStr(monthEvent.endDate)}</Text>
                </FlexContainer>
            </Card>
            <If condition={monthEvent.bonuses.length > 0}>
                <BonusesCard>
                    <Text size={'sm'} weight='semiBold'>Bonus</Text>
                    <FlexContainer>
                        {monthEvent.bonuses.map((bonus, index) => (
                            <>
                                <Text as='span'>
                                    <Text size={'sm'} as="span">{renderBonusType(bonus.type)}{' '}</Text>
                                    <Text size='md' weight='semiBold' as="span">x{bonus.multiplier}</Text>
                                </Text>
                                {index < monthEvent.bonuses.length - 1 && <Divider orientation='vertical' />}
                            </>
                        ))}
                    </FlexContainer>
                </BonusesCard>
            </If>
            <If condition={monthEvent.pokemons.length > 0}>
                <Card>
                    <FlexContainer>
                        <SectionIcon src={PokemonIcon} alt="Pokemons" />
                        <Divider orientation='vertical' />
                        <StyledPokemonCardsContainer>
                            {monthEvent.pokemons.length > 0 && monthEvent.pokemons.map(pokemon => (
                                <PokemonCardItem pokemon={pokes[pokemon.id]} />
                            ))}
                        </StyledPokemonCardsContainer>
                    </FlexContainer>
                </Card>
            </If>
            <If condition={monthEvent.wilds.length > 0}>
                <Card>
                    <FlexContainer>
                        <SectionIcon src={WildIcon} alt="Salvajes" />
                        <Divider orientation='vertical' />
                        <StyledPokemonCardsContainer>
                            {monthEvent.wilds.map(pokemon => (
                                <PokemonCardItem pokemon={pokes[pokemon.id]} />
                            ))}
                        </StyledPokemonCardsContainer>
                    </FlexContainer>
                </Card>
            </If>
            <If condition={monthEvent.incense.length > 0}>
                <Card>
                    <FlexContainer>
                        <SectionIcon src={IncenseIcon} alt="Incienso" />
                        <Divider orientation='vertical' />
                        <StyledPokemonCardsContainer>
                            {monthEvent.incense.map(pokemon => (
                                <PokemonCardItem pokemon={pokes[pokemon.id]} />
                            ))}
                        </StyledPokemonCardsContainer>
                    </FlexContainer>
                </Card>
            </If>
            <If condition={monthEvent.lure.length > 0}>
                <Card>
                    <FlexContainer>
                        <SectionIcon src={LureIcon} alt="Lure" />
                        <Divider orientation='vertical' />
                        <StyledPokemonCardsContainer>
                            {monthEvent.lure.map(pokemon => (
                                <PokemonCardItem pokemon={pokes[pokemon.id]} />
                            ))}
                        </StyledPokemonCardsContainer>
                    </FlexContainer>
                </Card>
            </If>
            <If condition={monthEvent.raids.length > 0}>
                <Card>
                    <FlexContainer>
                        <SectionIcon src={RaidImage} alt="Incursiones" />
                        <Divider orientation='vertical' />
                        <StyledPokemonCardsContainer>
                            {monthEvent.raids.map(r => r.pokemon).map(pokemon => (
                                <PokemonCardItem pokemon={pokes[pokemon.id]} />
                            ))}
                        </StyledPokemonCardsContainer>
                    </FlexContainer>
                </Card>
            </If>
            <If condition={monthEvent.eggs.length > 0}>
                <Card>
                    <FlexContainer>
                        <SectionIcon src={EggIcon} alt="Huevos" />
                        <Divider orientation='vertical' />
                        <StyledPokemonCardsContainer>
                            {monthEvent.eggs.map(e => e.pokemon).map(pokemon => (
                                <PokemonCardItem pokemon={pokes[pokemon.id]} />
                            ))}
                        </StyledPokemonCardsContainer>
                    </FlexContainer>
            </Card>
            </If>
            <If condition={monthEvent.fieldResearches.length > 0}>
                <Card>
                    <FlexContainer>
                        <SectionIcon src={FieldResearchIcon} alt="Campo" />
                        <Divider orientation='vertical' />
                        <StyledPokemonCardsContainer>
                            {monthEvent.fieldResearches.map(f => f.pokemon).map(pokemon => (
                                <PokemonCardItem pokemon={pokes[pokemon.id]} />
                            ))}
                        </StyledPokemonCardsContainer>
                    </FlexContainer>
                </Card>
            </If>
        </FlexContainer>
    </Container>)
};
