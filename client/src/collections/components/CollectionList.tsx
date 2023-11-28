
import styled from 'styled-components';
import {EntityListCard, Text} from "@consus/react-ui";
import {EntityCardsList} from '@consus/react-ui';
import {Collection} from "../collection.interface";
import {EmptyMessage} from "../../shared/components/EmptyMessage";

const EntityListCardContainer = styled.div`
  display: flex;
  gap: ${({theme}: any) => theme.spacing.xs}px;
  flex-direction: column;
`

interface Props {
    collections: Collection[];
    selectedCollection: Collection | null;
    onCollectionClick: (collection: Collection) => void;
    onRemoveCollectionClick?: (collection: Collection) => Promise<void>;
}

export const CollectionList = ({
    collections,
    selectedCollection,
    onCollectionClick,
    onRemoveCollectionClick,
                            }: Props) => {
    return (<EntityCardsList items={collections}
                             paginated={true}
                             paginationProps={{
                                 hideOnSinglePage: true,
                                 pageSize: 7,
                             }}
                             render={((collection: Collection, active: boolean) => (
                                 <EntityListCard key={collection.name}
                                                 active={collection._id === selectedCollection?._id}
                                                 confirmationRemoveMessage={'¿Estas seguro que querés eliminar la colleccion?'}
                                                 onClickRemove={() => !!onRemoveCollectionClick && onRemoveCollectionClick(collection)}
                                 >
                                     <EntityListCardContainer>
                                         <Text size={'sm'} weight={'semiBold'}>{collection.name}</Text>
                                     </EntityListCardContainer>
                                 </EntityListCard>
                             )) as any}
                             emptyMessage={<EmptyMessage message={'Las plural_entity_name que vayas creando se mostraran aquí'} />}
                             onClick={onCollectionClick}
    />)
};
