import {useCollections, useRemoveCollection} from './collection.hooks';
import { Collection } from "./collection.interface";
import {Card, Container, InteractiveButtonsPanel, NewEntityCard, SkeletonLoader, Text} from '@consus/react-ui';
import { Link, useParams } from "react-router-dom";
import { history } from "../shared/history";
import { CollectionCardsSkeletons } from "./components/CollectionCardsSkeletons/CollectionCardsSkeletons";
import { ListCardsContainer } from "../core/components/ListCardsContainer/ListCardsContainer";
import styles from './CollectionPage.module.css';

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
                        <Card className={styles.collectionCardContainer} key={collection.name}>
                            <InteractiveButtonsPanel showRemove={true}
                                warningMessage={'¿Estás seguro que deseas eliminar esta colección?'}
                                onAcceptRemove={() => handleRemoveCollection(collection)}
                                onEditClick={() => history.push(`/colecciones/${collection._id}/editar`)} />
                            <Link className={styles.styledLink} to={`/colecciones/${collection._id}`}>
                                <Text size={'sm'} weight={'semiBold'}>{collection.name}</Text>
                                <Text size={'xs'}>{collection.description}</Text>
                                {
                                    !collection.pokedexId && (
                                        <Text size={'xs'}>{displayGeneration(collection)}</Text>
                                    )
                                }
                            </Link>
                        </Card>
                    ))
                }
            </SkeletonLoader>
            <NewEntityCard description={'Nueva colección'} onClick={() => history.push('/colecciones/nueva')} />
        </ListCardsContainer>
    </Container>)
};
