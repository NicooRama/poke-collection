import {Provider} from "../provider.interface";
import {HeaderTitleCard, Text} from '@consus/react-ui';
import styled from "styled-components";

const Container = styled.div`
    display: grid;
  grid-template-columns: 1fr;
  grid-gap: 8px;
`

interface Props {
    provider: Provider;
    onEditClick: () => void;
}

export const ProviderDetails = ({provider, onEditClick}: Props) => {
    return (<Container>
        <HeaderTitleCard text={provider.name} showBadge={false} active={true} onEditClick={onEditClick}/>
        <div>
            <Text size={'sm'} tag={'h2'}>Página de búsqueda: </Text>
            <Text size={'sm'} weight={'semiBold'}>{provider.searchPage}</Text>
        </div>
    </Container>)
};
