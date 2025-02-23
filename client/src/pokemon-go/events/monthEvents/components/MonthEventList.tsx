
import styled from 'styled-components';
import {EntityListCard, Text} from "@consus/react-ui";
import {EntityCardsList} from '@consus/react-ui';
import { MonthEvent } from "../monthEvent.interface";
import {EmptyMessage} from "../../shared/components/EmptyMessage";

const EntityListCardContainer = styled.div`
  display: flex;
  gap: ${({theme}: any) => theme.spacing.xs}px;
  flex-direction: column;
`

interface Props {
    monthEvents: MonthEvent[];
    selectedMonthEvent: MonthEvent | null;
    onMonthEventClick: (monthEvent: MonthEvent) => void;
    onRemoveMonthEventClick?: (monthEvent: MonthEvent) => Promise<void>;
}

export const MonthEventList = ({
    monthEvents,
    selectedMonthEvent,
    onMonthEventClick,
    onRemoveMonthEventClick,
                            }: Props) => {
    return (<EntityCardsList items={ monthEvents }
                             paginated={true}
                             paginationProps={ {
                                 hideOnSinglePage: true,
                                 pageSize: 7,
                             } }
                             render={((monthEvent: MonthEvent, active: boolean) => (
                                 <EntityListCard key={monthEvent.name}
                                                 active={monthEvent._id === selectedMonthEvent?._id}
                                                 confirmationRemoveMessage={'¿Estas seguro que querés eliminar la eventos del mes?'}
                                                 onClickRemove={() => !!onRemoveMonthEventClick && onRemoveMonthEventClick(monthEvent)}
                                 >
                                     <EntityListCardContainer>
                                         <Text size={'sm'} weight={'semiBold'}>{monthEvent.name}</Text>
                                     </EntityListCardContainer>
                                 </EntityListCard>
                             )) as any}
                             emptyMessage={<EmptyMessage message={'las eventos del mes que vayas creando se mostraran aquí'} />}
                             onClick={onMonthEventClick}
    />)
};
