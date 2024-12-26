
import {Card, CardFooter, Description, Divider, mobileMediaQuery, Text} from '@consus/react-ui';
import styled from 'styled-components';
import { EventChecklist } from '../eventChecklist.interface';

const StyledCard = styled(Card)`
  padding: 0;
`

const Container = styled.div`
  display: flex;
  padding: ${({theme}: any) => theme.spacing.md}px;
  gap: ${({theme}: any) => theme.spacing.xs}px;
  flex-direction: column;

  & > div > p {
    margin: 0;
  }
`

const HeaderContainer = styled.div`
  display: flex;
  gap: ${({theme}: any) => theme.spacing.xs}px;
  flex-direction: row;
  align-items: center;
  padding-bottom: ${({theme}: any) => theme.spacing.xxs}px;

  p {
    cursor: pointer;
  }

  ${mobileMediaQuery} {
    flex-direction: column;
    align-items: self-start;
    & > div {
      margin-left: 0;
    }
  }
`

interface Props {
    eventChecklist: EventChecklist;
    onDetailsClick: () => void;
    onRemove: (eventChecklist: EventChecklist) => Promise<void>;
}

export const EventChecklistCard = ({
                                eventChecklist,
                                onDetailsClick,
                                onRemove}: Props) => {
    return (<StyledCard>
        <Container>
            <HeaderContainer>
                <Text size={'sm'} weight={'semiBold'}>{ eventChecklist.name}</Text>
            </HeaderContainer>
        </Container>
        <CardFooter editLink={`/go/event-checklist/${ eventChecklist._id}/editar`}
                    actionText={'Ver detalle'}
                    showActionButton={true}
                    onActionClick={onDetailsClick}
                    confirmationRemoveMessage={'¿Estás seguro que querés eliminar el checklist de evento?'}
                    editTitle={"Editar checklist de evento"} removeTitle={"Eliminar checklist de evento"} onClickRemove={async() => await onRemove(eventChecklist)}/>
    </StyledCard>)
};
