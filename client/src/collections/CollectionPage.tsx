import { useCollections, useRemoveCollection, useSelectedCollection } from "./collection.hooks";
import { Collection } from "./collection.interface";
import {
    Card,
    ConfirmationPopoverButton,
    Container, InteractiveButtonsPanel,
    InteractiveRemoveButton,
    NewEntityCard,
    SkeletonLoader,
    Text, TrashButton
} from '@consus/react-ui';
import { Link, useParams } from "react-router-dom";
import { history } from "../shared/history";
import styled from "styled-components";
import { CollectionCardsSkeletons } from "./components/CollectionCardsSkeletons/CollectionCardsSkeletons";
import { ListCardsContainer } from "../core/components/ListCardsContainer/ListCardsContainer";


const CollectionCardContainer = styled(Card)`
    padding: 0;

    &:hover {
        cursor: pointer;
        background-color: ${({ theme }: any) => theme.colors.primary.light};
        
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

    const displayGeneration = (collection: Collection) => {
        if (collection.type === 'dynamax') {
            return 'Dynamax';
        }
        if (collection.type === 'shadow') {
            return 'Shadow';
        }
        return `${collection.generation}° Generación`;
    }

    return (<Container>
        <ListCardsContainer>
            <SkeletonLoader loading={loading} skeleton={<CollectionCardsSkeletons />}>
                {
                    collections.map((collection) => (
                        <CollectionCardContainer key={collection.name}>
                            <InteractiveButtonsPanel showRemove={true}
                                warningMessage={'¿Estás seguro que deseas eliminar esta colección?'}
                                onAcceptRemove={() => handleRemoveCollection(collection)}
                                onEditClick={() => history.push(`/colecciones/${collection._id}/editar`)} />
                            <StyledLink to={`/colecciones/${collection._id}`}>
                                <Text size={'sm'} weight={'semiBold'}>{collection.name}</Text>
                                <Text size={'xs'}>{collection.description}</Text>
                                {
                                    !collection.pokedexId && (
                                        <Text size={'xs'}>{displayGeneration(collection)}</Text>
                                    )
                                }
                            </StyledLink>
                        </CollectionCardContainer>
                    ))
                }
            </SkeletonLoader>
            <NewEntityCard description={'Nueva colección'} onClick={() => history.push('/colecciones/nueva')} />
        </ListCardsContainer>
    </Container>)
};
