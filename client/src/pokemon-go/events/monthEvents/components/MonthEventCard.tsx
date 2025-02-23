
import {Card, CardFooter, Description, Divider, mobileMediaQuery, Text} from '@consus/react-ui';
import styled from 'styled-components';
import { MonthEvent } from '../monthEvent.interface';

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
    monthEvent: MonthEvent;
    onDetailsClick: () => void;
    onRemove: (monthEvent: MonthEvent) => Promise<void>;
}

export const MonthEventCard = ({
                                monthEvent,
                                onDetailsClick,
                                onRemove}: Props) => {
    return (<StyledCard>
        <Container>
            <HeaderContainer>
                <Text size={'sm'} weight={'semiBold'}>{monthEvent.key}</Text>
            </HeaderContainer>
        </Container>
        <CardFooter editLink={`/go/eventos-del-mes/${monthEvent._id}/editar`}
                    actionText={'Ver detalle'}
                    showActionButton={true}
                    onActionClick={onDetailsClick}
                    confirmationRemoveMessage={'¿Estás seguro que querés eliminar la eventos del mes?'}
                    editTitle={"Editar eventos del mes"} removeTitle={"Eliminar eventos del mes"} onClickRemove={async() => await onRemove(monthEvent)}/>
    </StyledCard>)
};
