
import styled from 'styled-components';
import {EntityListCard, Text} from "@consus/react-ui";
import {EntityCardsList} from '@consus/react-ui';
import { EventChecklist } from "../eventChecklist.interface";
import {EmptyMessage} from "../../shared/components/EmptyMessage";

const EntityListCardContainer = styled.div`
  display: flex;
  gap: ${({theme}: any) => theme.spacing.xs}px;
  flex-direction: column;
`

interface Props {
    eventChecklists: EventChecklist[];
    selectedEventChecklist: EventChecklist | null;
    onEventChecklistClick: (eventChecklist: EventChecklist) => void;
    onRemoveEventChecklistClick?: (eventChecklist: EventChecklist) => Promise<void>;
}

export const EventChecklistList = ({
    eventChecklists,
    selectedEventChecklist,
    onEventChecklistClick,
    onRemoveEventChecklistClick,
                            }: Props) => {
    return (<EntityCardsList items={ eventChecklists }
                             paginated={true}
                             paginationProps={ {
                                 hideOnSinglePage: true,
                                 pageSize: 7,
                             } }
                             render={((eventChecklist: EventChecklist, active: boolean) => (
                                 <EntityListCard key={ eventChecklist.name}
                                                 active={ eventChecklist._id === selectedEventChecklist?._id}
                                                 confirmationRemoveMessage={'¿Estas seguro que querés eliminar el checklist de evento?'}
                                                 onClickRemove={() => !!onRemoveEventChecklistClick && onRemoveEventChecklistClick(eventChecklist)}
                                 >
                                     <EntityListCardContainer>
                                         <Text size={'sm'} weight={'semiBold'}>{ eventChecklist.name}</Text>
                                     </EntityListCardContainer>
                                 </EntityListCard>
                             )) as any}
                             emptyMessage={<EmptyMessage message={'los checklist de eventos que vayas creando se mostraran aquí'} />}
                             onClick={onEventChecklistClick}
    />)
};
