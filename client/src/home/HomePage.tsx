import {
    Card,
    Checkbox,
    Container,
    Input,
    LoaderWrapper,
    mobileMediaQuery,
    TagList,
    ThemeColorIndex,
    useToggle
} from "@consus/react-ui-v2";
import styled from "@emotion/styled";
import {useEffect, useState} from "react";
import {getGroups, getProviders, updateGroup, updatePokemon} from "../core/pokemon.service";
import {PokemonCard} from "./components/PokemonCard";
import {Group, Pokemon, statusList} from "./pokemon.interface";
import {TotalChart} from "./components/TotalChart";
import {statusColorMap, statusStrongColorMap, statusStrongestColorMap, statusToDisplay} from "./pokemon.utils";
import {getIn} from "formik";
import './modal.styles.css';
import {PokemonModal} from "./components/PokemonModal";
import {GroupModal} from "./components/GroupModal";
import {DonationButton} from "../shared/components/donation-button/DonationButton";

/** @jsxImportSource @emotion/react */

const Pokemons = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
  gap: 16px;

  img {
    width: 100%
  }
`

const Content = styled.div`
  display: flex;
  gap: 16px;
  flex-direction: column;
  position: relative;
`

const LeftColumn = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  grid-gap: ${({theme}: any) => theme.spacing.sm}px;
  width: fit-content;
  position: fixed;
  left: 5%;

  @media (max-width: 1880px) {
    display: none;
  }
`

const TotalChartCard = styled(Card)`
  width: fill-available;
  box-shadow: none;
`

const StyledInput = styled(Input)`
`

const SearchContainer = styled.div`
  display: grid;
  grid-template-columns: 1fr auto auto;
  gap: 12px;

  ${mobileMediaQuery} {
    grid-template-columns: 1fr;
    justify-content: stretch;
  }
`

const StyledTagList = styled(TagList)`
  flex-shrink: 0;

  &.status-tag-list {
    button {
      color: ${({theme}: any) => theme.colors.text};
    }
  }

  button.tag.owned-tag {
    flex-grow: 1;
    background-color: ${({theme}: any) => getIn(theme.colors, statusColorMap.get('owned') as ThemeColorIndex)};
    border: ${({theme}: any) => `1px solid ${getIn(theme.colors, statusStrongestColorMap.get('owned') as ThemeColorIndex)}`};

    &:hover, &.active {
      background-color: ${({theme}: any) => getIn(theme.colors, statusStrongColorMap.get('owned') as ThemeColorIndex)};
    }

    &:focus {
      box-shadow: 0 0 0 0.15rem ${({theme}: any) => getIn(theme.colors, statusColorMap.get('owned') as ThemeColorIndex)};,
    }
  }

  .shipped-tag {
    flex-grow: 1;
    background-color: ${({theme}: any) => getIn(theme.colors, statusColorMap.get('shipped') as ThemeColorIndex)};
    border: ${({theme}: any) => `1px solid ${getIn(theme.colors, statusStrongestColorMap.get('shipped') as ThemeColorIndex)}`};

    &:hover, &.active {
      background-color: ${({theme}: any) => getIn(theme.colors, statusStrongColorMap.get('shipped') as ThemeColorIndex)};
    }

    &:focus {
      box-shadow: 0 0 0 0.15rem ${({theme}: any) => getIn(theme.colors, statusColorMap.get('shipped') as ThemeColorIndex)};,
    }
  }

  .pending-tag {
    flex-grow: 1;
    background-color: ${({theme}: any) => getIn(theme.colors, statusColorMap.get('pending') as ThemeColorIndex)};
    border: ${({theme}: any) => `1px solid ${getIn(theme.colors, statusStrongestColorMap.get('pending') as ThemeColorIndex)}`};

    &:hover, &.active {
      background-color: ${({theme}: any) => getIn(theme.colors, statusStrongColorMap.get('pending') as ThemeColorIndex)};
    }

    &:focus {
      box-shadow: 0 0 0 0.15rem ${({theme}: any) => getIn(theme.colors, statusColorMap.get('pending') as ThemeColorIndex)};,
    }
  }
`

const VariantsContainer = styled.div`
  display: flex;
  gap: 12px;
`

const emptyGroup = {pokemons: [], providers: []}

const calculatePosition = (group: any) => {
    group.pokemons.forEach((pokemon: any, i: number) => {
        if (i === 0 && group.pokemons.length === 1) {
            pokemon.position = 'unique';
            return;
        }
        if (i === 0) {
            pokemon.position = 'first';
            return;
        }
        if (i === group.pokemons.length - 1) {
            pokemon.position = 'last';
            return;
        }
        pokemon.position = 'middle';
    })
}

export const HomePage = () => {
    const [filteredGroups, setFilteredGroups] = useState<any[]>([emptyGroup]);
    const [groups, setGroups] = useState<any[]>([emptyGroup]);
    const [pokemon, setPokemon] = useState<Pokemon | undefined>(undefined);
    const [group, setGroup] = useState<any>(undefined);
    const [loading, setLoading] = useState(true);
    const [isPokemonModalOpen, {turnOn: turnPokemonModalOn, turnOff: turnPokemonModalOff}]: any = useToggle(false);
    const [isGroupModalOpen, {turnOn: turnGroupModalOn, turnOff: turnGroupModalOff}]: any = useToggle(false);
    const [search, setSearch] = useState('');
    const [status, setStatus] = useState('');
    const [isOriginal, setIsOriginal] = useState(false);
    const [isVintage, setIsVintage] = useState(false);
    const [withBox, setWithBox] = useState(false);
    const [isBootLeg, setIsBootLeg] = useState(false);
    const [isFormView, setIsFormView] = useState(true);
    const [providers, setProviders] = useState<any[]>([]);
    const [providerLoading, setProviderLoading] = useState(true);

    useEffect(() => {
        loadGroups();
    }, [])

    useEffect(() => {
        const text = search.toLowerCase();
        const filteredGroups = groups.filter((group: any) => {
            return group.pokemons.some((pokemon: any) => {
                const filterName = pokemon.name.toLowerCase().startsWith(text) || pokemon.id == text;
                const filterStatus = status ? pokemon.status === status : true;
                const isOriginalFilter = !isOriginal || pokemon.isOriginal;
                const isVintageFilter = !isVintage || pokemon.isVintage;
                const withBoxFilter = !withBox || pokemon.withBox;
                const isBootLegFilter = !isBootLeg || pokemon.isBootLeg;
                return filterName && filterStatus && isOriginalFilter && isVintageFilter && withBoxFilter && isBootLegFilter;
            })
        });

        setFilteredGroups(filteredGroups);
    }, [groups, search, status, isOriginal, isVintage, withBox, isBootLeg])

    useEffect(() => {
        loadProviders();
    }, [])

    const loadProviders = () => {
        setProviderLoading(true)
        getProviders().then((providers) => {
            setProviders(providers);
        }).finally(() => setProviderLoading(false));
    }

    const loadGroups = () => {
        setLoading(true);
        getGroups().then((groups) => {
            groups.forEach((group: any) => {
                calculatePosition(group);
            })
            setGroups(groups);
        }).finally(() => setLoading(false))
    }

    const handleChangeFormView = () => {
        setIsFormView(!isFormView)
    }

    const handlePokemonClick = (pokemon: Pokemon) => {
        setPokemon(pokemon);
        turnPokemonModalOn();
    }

    const saveAsOwned = async (values: Pokemon, group: any) => {
        const pokemon = {...values, _id: undefined, position: undefined};
        pokemon.status = 'owned';
        await handleSavePokemon(pokemon as any, group);
    }

    const handleSavePokemon = async (values: Pokemon, selectedGroup = group) => {
        const persistedGroup = await updatePokemon(selectedGroup._id, values);
        if (!persistedGroup) {
            return;
        }

        refreshGroups(persistedGroup, selectedGroup);
        turnPokemonModalOff();
    }

    const handleSaveGroup = async (selectedGroup: Group) => {
        const persistedGroup = await updateGroup(selectedGroup);
        refreshGroups(persistedGroup, selectedGroup);
        setGroup(persistedGroup)
        setIsFormView(false);
    }

    const refreshGroups = (persistedGroup: Group, selectedGroup: Group) => {
        if (!persistedGroup) {
            return;
        }
        setGroups((groups) => {
            const updatedGroups = [...groups];
            calculatePosition(persistedGroup);
            const index = updatedGroups.findIndex(group => group._id === selectedGroup._id);
            updatedGroups[index] = persistedGroup;
            return updatedGroups;
        });
    }

    const pokemons = groups.reduce((acumm, group) => [...acumm, ...group.pokemons], []);

    return (<Container>
        <LoaderWrapper loading={loading} center={true}>
            <Content>
                <PokemonModal pokemon={pokemon}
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
                <LeftColumn>
                    <TotalChartCard>
                        <TotalChart pokemons={pokemons}/>
                    </TotalChartCard>
                    <DonationButton/>
                </LeftColumn>
                <SearchContainer>
                    <StyledInput onTextChange={setSearch} placeholder={'Busca por nombre o numero...'}/>
                    <VariantsContainer>
                        <Checkbox onChange={setIsOriginal}>Es original</Checkbox>
                        <Checkbox onChange={setIsVintage}>Es vintage</Checkbox>
                        <Checkbox onChange={setIsBootLeg}>Es bootleg</Checkbox>
                        <Checkbox onChange={setWithBox}>Con caja</Checkbox>
                    </VariantsContainer>
                    <StyledTagList className={'status-tag-list'}
                                   items={statusList}
                                   render={statusToDisplay}
                                   color={'gray.dark'}
                                   onChange={setStatus}
                                   conditionalClassName={(item: any) => `${item}-tag`}
                    />
                </SearchContainer>
                <Pokemons>
                    {filteredGroups.map((group: Group) => (
                        group.pokemons.map((pokemon: any) => (
                            <PokemonCard pokemon={pokemon}
                                         group={group}
                                         onMiddleClick={() => {
                                             setGroup(group);
                                             turnGroupModalOn();
                                         }}
                                         onClick={(pokemon) => {
                                             setGroup(group);
                                             handlePokemonClick(pokemon);
                                         }}
                                         onRightClick={(pokemon) => {
                                             saveAsOwned(pokemon, group);
                                         }}
                            />
                        ))
                    ))}
                </Pokemons>
            </Content>
        </LoaderWrapper>
    </Container>)
};
