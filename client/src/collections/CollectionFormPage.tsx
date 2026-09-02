
import {useParams} from "react-router-dom";
import {useCollection, useSaveCollection, useUpdateCollection} from "./collection.hooks";
import {CollectionForm} from "./components/CollectionForm/CollectionForm";
import {CollectionFormSkeleton} from "./components/CollectionForm/CollectionFormSkeleton";
import {Container, SkeletonLoader} from '@consus/react-ui';

interface Props {
    editMode?: boolean
}

export const CollectionFormPage = ({editMode = false}: Props) => {
    const {id = ''} = useParams<{id: string }>();
    const [collection, isLoading] = useCollection(id);
    const [saveCollection] = useSaveCollection();
    const [updateCollection] = useUpdateCollection();

    const handleSubmit = async (values: any) => {
        if(editMode) {
            await updateCollection(values);
        } else {
            await saveCollection(values);
        }
    }

    return (<Container>
        <SkeletonLoader loading={isLoading} skeleton={<CollectionFormSkeleton />}>
            <CollectionForm collection={editMode ? collection : undefined} onSubmit={handleSubmit}/>
        </SkeletonLoader>
    </Container>)
};
