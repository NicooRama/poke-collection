
import styled from 'styled-components';
import {useParams} from "react-router-dom";
import {useSelectedCollection} from "./collection.hooks";
import {Container} from "@consus/react-ui";

const Content = styled.div`
    
`

export const CollectionDetailsPage = () => {
    const {id} = useParams<{ id: string }>();
    const [collection] = useSelectedCollection(id);

    if (!collection) return <div></div>;

    return (<Container>
        <Content>
        </Content>
    </Container>)
};
