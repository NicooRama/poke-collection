
import {useRemoveCollection, useCollections, useSelectedCollection} from "./collection.hooks";
import {Collection} from "./collection.interface";
import {CollectionCard} from "./components/CollectionCard";
import {CollectionCardSkeleton} from "./components/CollectionCardSkeleton";
import {Container, SkeletonLoader} from '@consus/react-ui';
import {ApiPageContainer, EntityDetails} from '@consus/react-ui';
import {useParams} from "react-router-dom";
import {history} from "../shared/history";
import {CollectionList} from "./components/CollectionList";
import {CollectionListSkeleton} from "./components/CollectionListSkeleton";

export const CollectionPage = () => {
    const params = useParams<{ id: string }>();
    const [collections, loading] = useCollections();
    const [selectedCollection, loadingCollection] = useSelectedCollection(params.id);
    const [removeCollection] = useRemoveCollection();

    const selectCollection = (collection: Collection) => {
        history.push(`/collections/${collection._id}`)
    };

    const handleRemoveCollection = async (collection: Collection) => {
        await removeCollection(collection._id as string);
        history.push(`/collections`)
    }

    const onDetailsClick = () => {
        history.push(`/collections/${selectedCollection._id}/detalle`);
    }

    return (<Container>
        <ApiPageContainer>
            <SkeletonLoader loading={loading} skeleton={<CollectionListSkeleton />}>
                <CollectionList collections={collections}
                             onCollectionClick={selectCollection}
                             selectedCollection={selectedCollection}
                             onRemoveCollectionClick={handleRemoveCollection}
                />
            </SkeletonLoader>
            <SkeletonLoader loading={loadingCollection} skeleton={<CollectionCardSkeleton />}>
                <EntityDetails>
                    {
                        selectedCollection && <CollectionCard collection={selectedCollection}
                                                        onDetailsClick={onDetailsClick}
                                                        onRemove={handleRemoveCollection}
                        />
                    }
                </EntityDetails>
            </SkeletonLoader>
        </ApiPageContainer>
    </Container>)
};
