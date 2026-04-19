import styled, {css} from 'styled-components';
import {useParams} from "react-router-dom";
import {usePokesCollected, useSelectedCollection, useUpdatePokemonCollected} from "./collection.hooks";
import {CollectionService} from "./collection.service";
import {
    Button,
    Container,
    FlexContainer,
    GridContainer,
    mobileMediaQuery,
    Text,
    useQueryParams,
    useToggle
} from "@consus/react-ui";
import {useInfinitePokeChains, useInfinitePokes} from "../pokes/pokemon.hooks";
import {CollectionVariant, Pokemon, PokemonFromCollection, PokemonVariant} from "./collection.interface";
import {useInView} from "react-intersection-observer";
import {useEffect, useState} from "react";
import {Status} from "../groups/group.interface";
import {PokemonFromCollectionModal} from "./components/PokemonFromCollectionModal/PokemonFromCollectionModal";
import {FiltersPanel} from "./components/FiltersPanel/FiltersPanel";
import {CollectionUtilitiesModal} from "./components/CollectionUtilitiesModal/CollectionUtilitiesModal";
import {PokemonCardsSection} from "../pokes/components/PokemonCardsSection/PokemonCardsSection";
import {OrderTypeButton} from "./components/OrderTypeButton/OrderTypeButton";
import {useStickyActive} from "../shared/hooks/useStickyActive";
import {ViewVariantsPanel} from "./components/ViewVariantsPanel/ViewVariantsPanel";
import { FiltersModal } from './components/FiltersModal/FiltersModal';
import { usePokemonBalls } from '../pokemon-pokeballs/pokemonPokeballs.hooks';
import { usePokeballs } from '../pokeballs/pokeball.hooks';
import { useEvolutionConditions } from "../pokedexs/pokedex.hooks";

const Content = styled.div`
    display: flex;
    gap: 16px;
    flex-direction: column;
    position: relative;
`

const StyledViewVariantsPanel = styled(ViewVariantsPanel)`
    ${mobileMediaQuery} {
        display: none;
    }
    position: absolute;
    left: -90px;
    top: 58px;
`

const StyledOrderTypeButton = styled(OrderTypeButton)`
    margin-left: auto;
    width: auto;

    ${mobileMediaQuery} {
        width: auto;
    }
`

const StyledFiltersPanel = styled(FiltersPanel)<{ isSticky: boolean }>`
    position: sticky;
    top: 60px;
    z-index: 2;
    margin: -${({theme}: any) => theme.spacing.md}px;
    padding: ${({theme}: any) => theme.spacing.md}px;
    margin: -${({theme}: any) => theme.spacing.md}px;
    padding: ${({theme}: any) => theme.spacing.md}px;

    ${mobileMediaQuery} {
        ${({isSticky}: any) =>
                isSticky &&
                css`
                    box-shadow: 0px 4px 9px -3px rgba(0, 0, 0, 0.25);
                `}
    }
`

const StyledButton = styled(Button)<{ hidden: boolean }>`
    ${({hidden, theme}: any) =>
            hidden &&
            css`
                visibility: hidden;

                ${mobileMediaQuery({theme})} {
                    display: none;
                }
            `}
`

const ExportSelect = styled.select`
    height: 36px;
    padding: 0 8px;
    border: 1px solid ${({theme}: any) => theme.colors.gray.darkest};
    border-radius: ${({theme}: any) => theme.borderRadius}px;
    background: transparent;
    // font-size: ${({theme}: any) => theme.font.size.sm}px;
    // color: ${({theme}: any) => theme.colors.text};
    cursor: pointer;

    &:disabled {
        opacity: 0.5;
        cursor: not-allowed;
    }
`

export const CollectionDetailsPage = () => {
    const {id} = useParams<{ id: string }>();
    const {ref: loadMoreRef, inView} = useInView();

    const [pokesCollected, loadingCollected] = usePokesCollected(id);
    const [collection] = useSelectedCollection(id);
    const [isPokemonModalOpen, {turnOn: turnPokemonModalOn, turnOff: turnPokemonModalOff}]: any = useToggle(false);
    const [isUtilitiesModalOpen, {
        turnOn: turnUtilitiesModalOn,
        turnOff: turnUtilitiesModalOff
    }]: any = useToggle(false);
    const [isFormView, setIsFormView] = useState(true);
    const [pokemon, setPokemon] = useState<Pokemon | undefined>(undefined);
    const [savePokeCollected, loadingSavePokeCollected] = useUpdatePokemonCollected();
    const {variant: variantParam, status} = useQueryParams<{ variant: PokemonVariant }>();
    const variant = variantParam || 'normal';
    // For pokedex-based collections, always use pokedex view (not group view)
    const isPokedexCollection = !!collection?.pokedexId;
    const [isGroupView, setIsGroupView] = useState(!isPokedexCollection);
    const [showVariantSelected, setShowVariantSelected] = useState<CollectionVariant | undefined>(undefined);
    const [isFiltersModalOpen, {turnOn: turnFiltersModalOn, turnOff: turnFiltersModalOff}]: any = useToggle(false);
    const [isLargeCardView, setIsLargeCardView] = useState(false);
    const [exportFormat, setExportFormat] = useState<'json' | 'csv' | 'xlsx'>('json');
    const [isExporting, setIsExporting] = useState(false);
    const [evolutionConditions] = useEvolutionConditions("1");

    const showUtilitiesButton = !!variant;

    const stickyActive = useStickyActive(60);

    const handleChangeFormView = () => {
        setIsFormView(!isFormView)
    }

    const handleUpdatePokemon = async (pokemon: PokemonFromCollection) => {
        await savePokeCollected(pokemon);
        turnPokemonModalOff();
    }

    const handlePokemonRightClick = async (pokemon: PokemonFromCollection) => {
        if(!showVariantSelected) {
            return await updatePokemonAsOwned(pokemon);
        }
        return await handleVariantChange(pokemon, 'owned', showVariantSelected);
    }

    const updatePokemonAsOwned = async (pokemon: PokemonFromCollection) => {
        const updatedPokemon = {
            ...pokemon,
            status: 'owned' as Status
        }
        await savePokeCollected(updatedPokemon);
    }

    const handleVariantChange = async (pokemon: PokemonFromCollection, status: Status, variant: CollectionVariant) => {
        const variants = pokemon.variants || {};
        variants[variant.type] = status;
        const updatedPokemon = {
            ...pokemon,
            status: pokemon.status || 'pending',
            variants,
        }
        await savePokeCollected(updatedPokemon);
    }

    const handleFromGoChange = async (pokemon: PokemonFromCollection) => {
        const updatedPokemon = {
            ...pokemon,
            isFromGo: !pokemon.isFromGo
        }
        await savePokeCollected(updatedPokemon);
    }

    const handleAlphaChange = async (pokemon: PokemonFromCollection) => {
        const updatedPokemon = {
            ...pokemon,
            alpha: !pokemon.alpha
        }
        await savePokeCollected(updatedPokemon);
    }

    const handlePokemonClick = (pokemon: Pokemon) => {
        setPokemon(pokemon);
        turnPokemonModalOn();
    }

    const [
        evolutionChainGroups,
        loadingEvolutionChains,
        fetchingEvolutionChains,
        fetchNextEvolutionChainPage
    ] = useInfinitePokeChains(isGroupView);

    const [
        pokedexGroups,
        loadingPokedex,
        fetchingPokedex,
        fetchNextPokedexPage
    ] = useInfinitePokes(!isGroupView);


    useEffect(() => {
        if (inView) {
            if (isGroupView) {
                fetchNextEvolutionChainPage();
            } else {
                fetchNextPokedexPage();
            }
        }
    }, [inView, isGroupView]);

    useEffect(() => {
    }, [showVariantSelected]);

    // Update isGroupView when collection changes (for pokedex collections)
    useEffect(() => {
        if (collection) {
            const isPokedexColl = !!collection.pokedexId;
            if (isPokedexColl) {
                setIsGroupView(false); // Force pokedex view for pokedex collections
            }
        }
    }, [collection]);

    if (!collection) return <div></div>;

    const handleChangeGroupsView = (value: boolean) => {
        setIsGroupView(value);
    }

    const handleToggleCardView = () => {
        setIsLargeCardView(!isLargeCardView);
    }

    const handleExport = async () => {
        setIsExporting(true);
        try {
            await CollectionService.exportCollection(id, collection.name, exportFormat);
        } finally {
            setIsExporting(false);
        }
    }

    const findPokeCollected = (foundPokemon = pokemon): PokemonFromCollection => {
        if (!foundPokemon) return {
            _id: '',
            userId: '',
            collectionId: '',
            id: 0,
            region: '',
            variant: variant,
            variants: {},
            quantity: 0,
            observations: [],
            status: '' as Status,
            gender: 'male',
            isFromGo: false,
            alpha: false
        }
        const key = `${foundPokemon.id}-${foundPokemon.region}-${variant}-${foundPokemon.gender}${foundPokemon.form ? `-${foundPokemon.form}` : ''}`;
        const pokeCollected = pokesCollected.get(key);
        if (pokeCollected) return pokeCollected;
        return {
            _id: undefined as unknown as string,
            userId: undefined as unknown as string,
            collectionId: id,
            id: foundPokemon.id,
            region: foundPokemon.region,
            variant: variant,
            variants: {},
            quantity: 0,
            observations: [],
            status: '' as Status,
            gender: foundPokemon.gender,
            form: foundPokemon.form,
            isFromGo: false,
            alpha: false
        }
    }

    return (<Container>
        <CollectionUtilitiesModal isOpen={isUtilitiesModalOpen} onClose={turnUtilitiesModalOff}
                                  collectionId={id}
        />
        <FiltersModal isOpen={isFiltersModalOpen} onClose={turnFiltersModalOff}
                      collection={collection}
        />
        <PokemonFromCollectionModal pokemon={pokemon}
                                    pokemonCollected={findPokeCollected()}
                                    isOpen={isPokemonModalOpen}
                                    onClose={turnPokemonModalOff}
                                    onFormSubmit={handleUpdatePokemon}
                                    isFormView={isFormView}
                                    onChangeFormView={handleChangeFormView}
                                    variant={variant}
                                    evolutionCondition={pokemon ? evolutionConditions?.get(pokemon.id) : undefined}
        />
        <Content>
            <StyledViewVariantsPanel variants={collection.variants} onVariantChange={setShowVariantSelected}/>
            <GridContainer columns={'1fr auto'}
                           align={'center'}
                           mobile={{columns: 1}}>
                <Text tag={'span'}>
                    <Text size={'md'} tag={'span'}>Colección de </Text>
                    <Text size={'md'} tag={'span'} weight={'semiBold'}>{collection.name}</Text>
                </Text>
                <FlexContainer>
                    <StyledButton variant={'secondary'} onClick={turnUtilitiesModalOn} hidden={!showUtilitiesButton}>Abrir
                        utilidades</StyledButton>
                    <ExportSelect
                        value={exportFormat}
                        onChange={e => setExportFormat(e.target.value as 'json' | 'csv' | 'xlsx')}
                        disabled={isExporting}
                    >
                        <option value="json">JSON</option>
                        <option value="csv">CSV</option>
                        <option value="xlsx">Excel</option>
                    </ExportSelect>
                    <StyledButton variant={'secondary'} onClick={handleExport} disabled={isExporting} hidden={false}>
                        {isExporting ? 'Exportando...' : 'Exportar'}
                    </StyledButton>
                    <StyledButton variant={'secondary'} onClick={turnFiltersModalOn}>Filtros</StyledButton>
                    <StyledButton variant={'secondary'} onClick={handleToggleCardView}>
                        {isLargeCardView ? 'Vista compacta' : 'Vista amplia'}
                    </StyledButton>
                </FlexContainer>
            </GridContainer>
            <StyledFiltersPanel isSticky={stickyActive}/>
            {!isPokedexCollection && (
                <FlexContainer align={'center'}>
                    <Text size={'sm'}
                          weight={'semiBold'}>{isGroupView ? 'Vista por evoluciones' : 'Vista por pokedex'}</Text>
                    <StyledOrderTypeButton onChange={handleChangeGroupsView}/>
                </FlexContainer>
            )}
            {isPokedexCollection && (
                <FlexContainer align={'center'}>
                    <Text size={'sm'} weight={'semiBold'}>Vista por pokédex</Text>
                </FlexContainer>
            )}

            {
                isGroupView ? (
                    <PokemonCardsSection
                        groups={evolutionChainGroups}
                        findPokeCollected={findPokeCollected}
                        onPokemonClick={handlePokemonClick}
                        onPokemonRightClick={handlePokemonRightClick}
                        onVariantChange={handleVariantChange}
                        onFromGoChange={handleFromGoChange}
                        onAlphaChange={handleAlphaChange}
                        variant={variant}
                        variantToShow={showVariantSelected}
                        variants={collection.variants}
                        fetching={fetchingEvolutionChains}
                        loading={loadingEvolutionChains}
                        cardType={isLargeCardView ? 'large' : 'compact'}
                        evolutionConditions={evolutionConditions}
                    />
                ) : (
                    <PokemonCardsSection
                        groups={pokedexGroups}
                        findPokeCollected={findPokeCollected}
                        onPokemonClick={handlePokemonClick}
                        onPokemonRightClick={handlePokemonRightClick}
                        onVariantChange={handleVariantChange}
                        onFromGoChange={handleFromGoChange}
                        onAlphaChange={handleAlphaChange}
                        variant={variant}
                        variantToShow={showVariantSelected}
                        variants={collection.variants}
                        fetching={fetchingPokedex}
                        loading={loadingPokedex}
                        cardType={isLargeCardView ? 'large' : 'compact'}
                        evolutionConditions={evolutionConditions}
                    />
                )
            }

            <div ref={loadMoreRef}/>

        </Content>
    </Container>);
};
