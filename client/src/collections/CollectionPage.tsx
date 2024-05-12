import {useCollections, useRemoveCollection, useSelectedCollection} from "./collection.hooks";
import {Collection} from "./collection.interface";
import {
    Card,
    ConfirmationPopoverButton,
    Container, InteractiveButtonsPanel,
    InteractiveRemoveButton,
    NewEntityCard,
    SkeletonLoader,
    Text, TrashButton
} from '@consus/react-ui';
import {Link, useParams} from "react-router-dom";
import {history} from "../shared/history";
import styled from "styled-components";
import {CollectionCardsSkeletons} from "./components/CollectionCardsSkeletons/CollectionCardsSkeletons";

const CollectionCardsContainer = styled.div`
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 300px));
    grid-template-rows: repeat(auto-fill, 150px);
    gap: ${({theme}: any) => theme.spacing.sm}px;
    justify-content: center;
    position: relative;

    & > div {
        height: auto;
        display: flex;
        gap: ${({theme}: any) => theme.spacing.xxs}px;
        flex-direction: column;
        place-items: center;
        place-content: center;
    }
`

const CollectionCardContainer = styled(Card)`
    padding: 0;

    &:hover {
        cursor: pointer;
        background-color: ${({theme}: any) => theme.colors.primary.light};
        
        .interactive-buttons-panel {
            opacity: 1;
            
            svg {
                display: flex;
            }
        }
    }
`

const ButtonsPanel = styled.div`
    position: absolute;
    right: -10px;
    top: -10px;

    button {
        svg {
            display: flex;
        }
    }
`

const StyledLink = styled(Link)`
    height: 100%;
    width: 100%;
    text-decoration: none;
    display: flex;

    flex-direction: column;
    place-items: center;
    justify-content: center;
    transition-duration: 0.3s;
`

export const CollectionPage = () => {
    const params = useParams<{ id: string }>();
    const [collections, loadingCollections] = useCollections();
    const [removeCollection, removing] = useRemoveCollection();

    const loading = loadingCollections || removing;

    const handleRemoveCollection = async (collection: Collection) => {
        await removeCollection(collection._id as string);
        history.push(`/colecciones`)
    }

    return (<Container>
        <CollectionCardsContainer>
            <SkeletonLoader loading={loading} skeleton={<CollectionCardsSkeletons/>}>
                {
                    collections.map((collection) => (
                        <CollectionCardContainer key={collection.name}>
                            <InteractiveButtonsPanel showRemove={true}
                                                     warningMessage={'¿Estás seguro que deseas eliminar esta colección?'}
                                                     onAcceptRemove={() => handleRemoveCollection(collection)}
                                                     onEditClick={() => history.push(`/colecciones/${collection._id}/editar`)}/>
                            <StyledLink to={`/colecciones/${collection._id}`}>
                                <Text size={'sm'} weight={'semiBold'}>{collection.name}</Text>
                                <Text size={'xs'}>{collection.description}</Text>
                                <Text size={'xs'}>{collection.generation}° Generación</Text>
                            </StyledLink>
                        </CollectionCardContainer>
                    ))
                }
            </SkeletonLoader>
            <NewEntityCard description={'Nueva colección'} onClick={() => history.push('/colecciones/nueva')}/>
        </CollectionCardsContainer>
    </Container>)
};
